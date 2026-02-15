import {
  ApiResponseSchema,
  ApiErrorSchema,
  PaginatedResponseSchema,
  SuccessResponseSchema,
  PetListingResponseSchema,
  ApplicationResponseSchema,
  UserResponseSchema,
  validateResponse,
} from '../api';

describe('API Response Schemas', () => {
  describe('ApiResponseSchema', () => {
    it('should validate successful response', () => {
      const data = { success: true, data: { id: 1 } };
      const result = ApiResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate error response', () => {
      const data = { success: false, error: { code: 'ERROR', message: 'Error' } };
      const result = ApiResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('ApiErrorSchema', () => {
    it('should validate error response', () => {
      const data = {
        error: { code: 'VALIDATION_ERROR', message: 'Validation failed', details: { email: 'Invalid' } },
      };
      const result = ApiErrorSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate error without details', () => {
      const data = { error: { code: 'ERROR', message: 'Error' } };
      const result = ApiErrorSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('PaginatedResponseSchema', () => {
    it('should validate paginated response', () => {
      const data = {
        data: [{ id: 1 }, { id: 2 }],
        total: 10,
        page: 1,
        limit: 10,
      };
      const result = PaginatedResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('SuccessResponseSchema', () => {
    it('should validate success response', () => {
      const data = { success: true, data: { id: 1 } };
      const result = SuccessResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject non-success response', () => {
      const data = { success: false, data: { id: 1 } };
      const result = SuccessResponseSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('PetListingResponseSchema', () => {
    it('should validate pet listing response', () => {
      const data = {
        listing: {
          id: '1',
          organization_id: 'org1',
          name: 'Max',
          species: 'dog',
          description: 'A friendly dog',
          location: 'Nairobi',
          photos: ['photo1.jpg'],
          status: 'available',
          is_featured: false,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
      };
      const result = PetListingResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('ApplicationResponseSchema', () => {
    it('should validate application response', () => {
      const data = {
        id: '1',
        adopter_id: 'user1',
        listing_id: 'listing1',
        contact_phone: '+254 712 345 678',
        housing_situation: 'I own a house',
        pet_experience: 'I have owned dogs before',
        status: 'pending',
        priority_level: 1,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      };
      const result = ApplicationResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('UserResponseSchema', () => {
    it('should validate user response', () => {
      const data = {
        id: '1',
        email: 'user@example.com',
        name: 'John Doe',
        role: 'adopter',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        is_active: true,
      };
      const result = UserResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('validateResponse', () => {
    it('should return valid result for valid data', () => {
      const data = { success: true, data: { id: 1 } };
      const result = validateResponse(data, ApiResponseSchema);
      expect(result.valid).toBe(true);
      if (result.valid) {
        expect(result.data).toEqual(data);
      }
    });

    it('should return invalid result for invalid data', () => {
      const data = { success: 'not a boolean' };
      const result = validateResponse(data, ApiResponseSchema);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.error).toBeDefined();
      }
    });
  });
});
