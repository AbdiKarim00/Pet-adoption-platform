import { z } from 'zod';

/**
 * Form Validation Schemas
 * 
 * Zod schemas for client-side form validation
 */

// Pet Listing Form Schema
export const PetListingFormSchema = z.object({
  name: z.string().min(1, 'Pet name is required').max(100, 'Pet name must be 100 characters or less'),
  species: z.enum(['dog', 'cat'], { required_error: 'Species is required' }),
  breed: z.string().max(100, 'Breed must be 100 characters or less').optional(),
  age_years: z.number().int().min(0, 'Age must be 0 or greater').max(30, 'Age must be 30 or less').optional(),
  age_months: z.number().int().min(0, 'Age must be 0 or greater').max(11, 'Age must be 11 or less').optional(),
  size: z.enum(['small', 'medium', 'large'], { required_error: 'Size is required' }),
  gender: z.enum(['male', 'female'], { required_error: 'Gender is required' }),
  description: z.string().min(1, 'Description is required').min(20, 'Description must be at least 20 characters'),
  location: z.string().min(1, 'Location is required').max(200, 'Location must be 200 characters or less'),
  county_id: z.number().int().min(1, 'County is required'),
  sub_county_id: z.number().int().min(1, 'Sub-county is required').optional(),
  photos: z.array(z.instanceof(File)).min(1, 'At least one photo is required').optional(),
});

export type PetListingFormData = z.infer<typeof PetListingFormSchema>;

// Application Form Schema
export const ApplicationFormSchema = z.object({
  contact_phone: z.string()
    .min(1, 'Phone number is required')
    .regex(/^[\d\s\-\+\(\)]+$/, 'Please enter a valid phone number')
    .max(20, 'Phone number must be 20 characters or less'),
  housing_situation: z.string()
    .min(1, 'Housing situation is required')
    .min(20, 'Please provide more details (at least 20 characters)'),
  pet_experience: z.string()
    .min(1, 'Pet experience is required')
    .min(20, 'Please provide more details (at least 20 characters)'),
  references: z.string().max(500, 'References must be 500 characters or less').optional(),
});

export type ApplicationFormData = z.infer<typeof ApplicationFormSchema>;

// Foster Registration Form Schema
export const FosterRegistrationFormSchema = z.object({
  phone: z.string()
    .min(1, 'Phone number is required')
    .regex(/^[\+]?[\d\s\-\(\)]+$/, 'Please enter a valid phone number')
    .max(20, 'Phone number must be 20 characters or less'),
  address: z.string().min(1, 'Address is required').max(300, 'Address must be 300 characters or less'),
  housing_type: z.enum(['house', 'apartment', 'other'], { required_error: 'Housing type is required' }),
  has_yard: z.boolean().optional(),
  other_pets: z.string().max(300, 'Other pets info must be 300 characters or less').optional(),
  availability: z.enum(['available', 'limited', 'unavailable'], { required_error: 'Availability is required' }),
  preferred_species: z.enum(['both', 'dog', 'cat'], { required_error: 'Preferred species is required' }),
  preferred_size: z.enum(['any', 'small', 'medium', 'large'], { required_error: 'Preferred size is required' }),
  experience: z.string().max(1000, 'Experience info must be 1000 characters or less').optional(),
});

export type FosterRegistrationFormData = z.infer<typeof FosterRegistrationFormSchema>;

// Donation Form Schema
export const DonationFormSchema = z.object({
  amount: z.string()
    .min(1, 'Donation amount is required')
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: 'Please enter a valid amount',
    })
    .refine((val) => parseFloat(val) >= 1, {
      message: 'Minimum donation amount is 1',
    }),
  is_anonymous: z.boolean().optional(),
  payment_method: z.enum(['stripe', 'mpesa'], { required_error: 'Payment method is required' }),
});

export type DonationFormData = z.infer<typeof DonationFormSchema>;

// Health Record Form Schema
export const HealthRecordFormSchema = z.object({
  record_date: z.string().min(1, 'Record date is required'),
  record_type: z.enum(['vaccination', 'treatment', 'checkup', 'surgery'], { required_error: 'Record type is required' }),
  description: z.string().min(1, 'Description is required').min(10, 'Description must be at least 10 characters'),
  veterinary_clinic: z.string().max(200, 'Clinic name must be 200 characters or less').optional(),
  veterinarian_name: z.string().max(100, 'Veterinarian name must be 100 characters or less').optional(),
  documents: z.array(z.instanceof(File)).max(10, 'Maximum 10 documents allowed').optional(),
});

export type HealthRecordFormData = z.infer<typeof HealthRecordFormSchema>;

// Helper function to validate form data with Zod
export function validateFormData<T>(
  data: unknown,
  schema: z.ZodType<T>
): { valid: true; data: T } | { valid: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { valid: true, data: result.data };
  }
  
  // Convert Zod errors to form errors
  const errors: Record<string, string> = {};
  result.error.errors.forEach((err) => {
    if (err.path.length > 0) {
      errors[err.path[0] as string] = err.message;
    }
  });
  
  return { valid: false, errors };
}
