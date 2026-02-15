import {
  PetListingFormSchema,
  ApplicationFormSchema,
  FosterRegistrationFormSchema,
  DonationFormSchema,
  HealthRecordFormSchema,
  validateFormData,
} from '../forms';

describe('Form Schemas', () => {
  describe('PetListingFormSchema', () => {
    it('should validate valid pet listing data', () => {
      const data = {
        name: 'Max',
        species: 'dog',
        breed: 'Labrador',
        age_years: 2,
        age_months: 3,
        size: 'medium',
        gender: 'male',
        description: 'A friendly dog',
        location: 'Nairobi',
        county_id: 1,
        sub_county_id: 2,
      };
      const result = PetListingFormSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject empty name', () => {
      const data = { ...PetListingFormSchema.shape, name: '' };
      const result = PetListingFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing species', () => {
      const data = { name: 'Max', species: undefined };
      const result = PetListingFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject description less than 20 characters', () => {
      const data = {
        name: 'Max',
        species: 'dog',
        description: 'Short',
        location: 'Nairobi',
        county_id: 1,
      };
      const result = PetListingFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('ApplicationFormSchema', () => {
    it('should validate valid application data', () => {
      const data = {
        contact_phone: '+254 712 345 678',
        housing_situation: 'I own a house with a large yard',
        pet_experience: 'I have owned dogs for 5 years',
        references: 'Dr. Smith, 123 Main St',
      };
      const result = ApplicationFormSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject empty phone', () => {
      const data = { contact_phone: '' };
      const result = ApplicationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject invalid phone format', () => {
      const data = { contact_phone: 'invalid' };
      const result = ApplicationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject housing situation less than 20 characters', () => {
      const data = {
        contact_phone: '+254 712 345 678',
        housing_situation: 'Short',
      };
      const result = ApplicationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('FosterRegistrationFormSchema', () => {
    it('should validate valid foster registration data', () => {
      const data = {
        phone: '+254 700 000 000',
        address: '123 Nairobi Road',
        housing_type: 'house',
        has_yard: true,
        other_pets: '2 dogs',
        availability: 'available',
        preferred_species: 'both',
        preferred_size: 'any',
        experience: 'I have fostered before',
      };
      const result = FosterRegistrationFormSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject empty phone', () => {
      const data = { phone: '' };
      const result = FosterRegistrationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject invalid phone format', () => {
      const data = { phone: 'invalid' };
      const result = FosterRegistrationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing housing_type', () => {
      const data = { housing_type: undefined };
      const result = FosterRegistrationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('DonationFormSchema', () => {
    it('should validate valid donation data', () => {
      const data = {
        amount: '100',
        is_anonymous: false,
        payment_method: 'stripe',
      };
      const result = DonationFormSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject empty amount', () => {
      const data = { amount: '' };
      const result = DonationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject amount less than 1', () => {
      const data = { amount: '0.50' };
      const result = DonationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject invalid payment method', () => {
      const data = { payment_method: 'invalid' };
      const result = DonationFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('HealthRecordFormSchema', () => {
    it('should validate valid health record data', () => {
      const data = {
        record_date: '2024-01-01',
        record_type: 'vaccination',
        description: 'Rabies vaccination administered',
        veterinary_clinic: 'Animal Clinic',
        veterinarian_name: 'Dr. Smith',
      };
      const result = HealthRecordFormSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject empty record_date', () => {
      const data = { record_date: '' };
      const result = HealthRecordFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing record_type', () => {
      const data = { record_type: undefined };
      const result = HealthRecordFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject description less than 10 characters', () => {
      const data = {
        record_date: '2024-01-01',
        record_type: 'vaccination',
        description: 'Short',
      };
      const result = HealthRecordFormSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('validateFormData', () => {
    it('should return valid result for valid data', () => {
      const data = {
        name: 'Max',
        species: 'dog',
        description: 'A friendly dog that loves to play',
        location: 'Nairobi',
        county_id: 1,
      };
      const result = validateFormData(data, PetListingFormSchema);
      expect(result.valid).toBe(true);
      if (result.valid) {
        expect(result.data.name).toBe('Max');
      }
    });

    it('should return invalid result for invalid data', () => {
      const data = { name: '' };
      const result = validateFormData(data, PetListingFormSchema);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.errors).toBeDefined();
        expect(result.errors.name).toBeDefined();
      }
    });
  });
});
