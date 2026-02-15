import { z } from 'zod';

/**
 * API Response Schemas
 * 
 * Zod schemas for runtime validation of API responses
 */

// Base response schema
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any(),
  message: z.string().optional(),
});

// Error response schema
export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.any()).optional(),
  }),
});

// Paginated response schema
export const PaginatedResponseSchema = z.object({
  data: z.array(z.any()),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

// Success response schema
export const SuccessResponseSchema = z.object({
  success: z.literal(true),
  data: z.any(),
});

// Pet listing response schema
export const PetListingResponseSchema = z.object({
  listing: z.object({
    id: z.string(),
    organization_id: z.string(),
    name: z.string(),
    species: z.enum(['dog', 'cat']),
    breed: z.string().optional(),
    age_years: z.number().optional(),
    age_months: z.number().optional(),
    size: z.enum(['small', 'medium', 'large']).optional(),
    gender: z.enum(['male', 'female']).optional(),
    description: z.string(),
    location: z.string(),
    county_id: z.number().optional(),
    sub_county_id: z.number().optional(),
    photos: z.array(z.string()),
    status: z.enum(['available', 'pending', 'adopted', 'fostered']),
    is_featured: z.boolean(),
    featured_until: z.string().optional(),
    created_at: z.string(),
    updated_at: z.string(),
  }),
});

// Application response schema
export const ApplicationResponseSchema = z.object({
  id: z.string(),
  adopter_id: z.string(),
  listing_id: z.string(),
  contact_phone: z.string(),
  housing_situation: z.string(),
  pet_experience: z.string(),
  references: z.string().optional(),
  status: z.enum(['pending', 'approved', 'rejected']),
  review_reason: z.string().optional(),
  reviewed_by: z.string().optional(),
  reviewed_at: z.string().optional(),
  priority_level: z.number(),
  queue_position: z.number().optional(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

// User response schema
export const UserResponseSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: z.enum(['adopter', 'shelter_staff', 'rescuer', 'foster', 'admin']),
  avatar_url: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
  is_active: z.boolean(),
});

// Organization profile response schema
export const OrganizationProfileResponseSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  organization_name: z.string(),
  organization_type: z.enum(['shelter', 'ngo', 'independent_rescuer']),
  registration_number: z.string().optional(),
  physical_address: z.string(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  phone: z.string(),
  description: z.string().optional(),
  verification_status: z.enum(['pending', 'verified', 'rejected']),
  verification_reason: z.string().optional(),
  verified_at: z.string().optional(),
  verified_by: z.string().optional(),
  subscription_tier: z.enum(['free', 'basic', 'premium']),
  created_at: z.string(),
  updated_at: z.string(),
});

// Notification response schema
export const NotificationResponseSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  notification_type: z.enum([
    'application_status',
    'new_application',
    'donation_received',
    'matching_pet',
    'system',
  ]),
  title: z.string(),
  message: z.string(),
  related_entity_type: z.string().optional(),
  related_entity_id: z.string().optional(),
  is_read: z.boolean(),
  sent_via_email: z.boolean(),
  created_at: z.string(),
  read_at: z.string().optional(),
});

// Health record response schema
export const HealthRecordResponseSchema = z.object({
  id: z.string(),
  listing_id: z.string(),
  record_date: z.string(),
  record_type: z.enum(['vaccination', 'treatment', 'checkup', 'surgery']),
  description: z.string(),
  veterinary_clinic: z.string().optional(),
  veterinarian_name: z.string().optional(),
  documents: z.array(z.string()),
  created_at: z.string(),
  updated_at: z.string(),
});

// Donation response schema
export const DonationResponseSchema = z.object({
  id: z.string(),
  donor_id: z.string().optional(),
  recipient_id: z.string(),
  listing_id: z.string().optional(),
  amount: z.number(),
  platform_fee: z.number(),
  net_amount: z.number(),
  is_anonymous: z.boolean(),
  payment_method: z.string(),
  transaction_id: z.string(),
  status: z.enum(['pending', 'completed', 'failed', 'refunded']),
  created_at: z.string(),
  updated_at: z.string(),
});

// Foster profile response schema
export const FosterProfileResponseSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  phone: z.string(),
  address: z.string(),
  housing_type: z.enum(['house', 'apartment', 'other']),
  has_yard: z.boolean(),
  other_pets: z.string().optional(),
  availability: z.enum(['available', 'unavailable', 'limited']),
  preferred_species: z.enum(['dog', 'cat', 'both']),
  preferred_size: z.enum(['small', 'medium', 'large', 'any']),
  experience: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Placement response schema
export const PlacementResponseSchema = z.object({
  id: z.string(),
  listing_id: z.string(),
  foster_id: z.string(),
  start_date: z.string(),
  expected_end_date: z.string().optional(),
  actual_end_date: z.string().optional(),
  status: z.enum(['active', 'completed', 'cancelled']),
  notes: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

// County response schema
export const CountyResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string(),
});

// Sub-county response schema
export const SubCountyResponseSchema = z.object({
  id: z.number(),
  county_id: z.number(),
  name: z.string(),
});

// Auth response schema
export const AuthResponseSchema = z.object({
  user: UserResponseSchema,
  token: z.string(),
});

// Login response schema
export const LoginResponseSchema = z.object({
  user: UserResponseSchema,
  token: z.string(),
});

// Register response schema
export const RegisterResponseSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string().email(),
  }),
});

// Forgot password response schema
export const ForgotPasswordResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

// Reset password response schema
export const ResetPasswordResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

// Upload response schema
export const UploadResponseSchema = z.object({
  url: z.string(),
  filename: z.string(),
});

// Fee breakdown schema
export const FeeBreakdownSchema = z.object({
  amount: z.number(),
  platform_fee: z.number(),
  net_amount: z.number(),
  fee_percentage: z.number(),
});

// Dashboard stats schema
export const DashboardStatsSchema = z.object({
  applicationsCount: z.number(),
  unreadNotifications: z.number(),
  savedPetsCount: z.number(),
});

// Platform metrics schema
export const PlatformMetricsSchema = z.object({
  total_pets_listed: z.number(),
  adoptions_completed: z.number(),
  active_fosters: z.number(),
  total_applications: z.number(),
  total_organizations: z.number(),
});

// Audit log schema
export const AuditLogSchema = z.object({
  id: z.string(),
  admin_id: z.string(),
  action: z.string(),
  entity_type: z.string().optional(),
  entity_id: z.string().optional(),
  details: z.record(z.any()).optional(),
  ip_address: z.string().optional(),
  created_at: z.string(),
});

// Report schema
export const ReportSchema = z.object({
  period: z.string(),
  applications_submitted: z.number(),
  applications_approved: z.number(),
  applications_rejected: z.number(),
  adoptions_completed: z.number(),
});

// Foster stats schema
export const FosterStatsSchema = z.object({
  total_placements: z.number(),
  active_placements: z.number(),
  completed_placements: z.number(),
  total_days: z.number(),
});

// Validation helper function
export function validateResponse<T>(
  data: unknown,
  schema: z.ZodType<T>
): { valid: true; data: T } | { valid: false; error: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { valid: true, data: result.data };
  }
  return { valid: false, error: result.error };
}
