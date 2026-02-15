// User types
export type UserRole = 'adopter' | 'shelter_staff' | 'rescuer' | 'foster' | 'admin';
export type OAuthProvider = 'google' | 'facebook' | 'twitter' | 'github';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  oauth_provider?: OAuthProvider;
  oauth_provider_id?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

// Organization types
export type OrganizationType = 'shelter' | 'ngo' | 'independent_rescuer';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type SubscriptionTier = 'free' | 'basic' | 'premium';

export interface OrganizationProfile {
  id: string;
  user_id: string;
  organization_name: string;
  organization_type: OrganizationType;
  registration_number?: string;
  physical_address: string;
  latitude?: number;
  longitude?: number;
  phone: string;
  description?: string;
  verification_status: VerificationStatus;
  verification_reason?: string;
  verified_at?: string;
  verified_by?: string;
  subscription_tier: SubscriptionTier;
  created_at: string;
  updated_at: string;
}

// Pet Listing types
export type Species = 'dog' | 'cat';
export type Size = 'small' | 'medium' | 'large';
export type Gender = 'male' | 'female';
export type ListingStatus = 'available' | 'pending' | 'adopted' | 'fostered';

export interface County {
  id: number;
  name: string;
  code: string;
}

export interface SubCounty {
  id: number;
  county_id: number;
  name: string;
}

export interface PetListing {
  id: string;
  organization_id: string;
  organization?: OrganizationProfile;
  name: string;
  species: Species;
  breed?: string;
  age_years?: number;
  age_months?: number;
  size?: Size;
  gender?: Gender;
  description: string;
  location: string;
  county_id?: number;
  sub_county_id?: number;
  county_name?: string;
  sub_county_name?: string;
  organization_name?: string;
  organization_type?: string;
  organization_phone?: string;
  photos: string[];
  status: ListingStatus;
  is_featured: boolean;
  featured_until?: string;
  created_at: string;
  updated_at: string;
}

// Application types
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface Application {
  id: string;
  adopter_id: string;
  listing_id: string;
  contact_phone: string;
  housing_situation: string;
  pet_experience: string;
  references?: string;
  status: ApplicationStatus;
  review_reason?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  priority_level: number;
  queue_position?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  listing?: PetListing;
}

// Health Record types
export type RecordType = 'vaccination' | 'treatment' | 'checkup' | 'surgery';

export interface HealthRecord {
  id: string;
  listing_id: string;
  record_date: string;
  record_type: RecordType;
  description: string;
  veterinary_clinic?: string;
  veterinarian_name?: string;
  documents: string[];
  created_at: string;
  updated_at: string;
}

// Donation types
export type DonationStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Donation {
  id: string;
  donor_id?: string;
  recipient_id: string;
  listing_id?: string;
  amount: number;
  platform_fee: number;
  net_amount: number;
  is_anonymous: boolean;
  payment_method: string;
  transaction_id: string;
  status: DonationStatus;
  created_at: string;
  updated_at: string;
}

// Foster types
export type HousingType = 'house' | 'apartment' | 'other';
export type Availability = 'available' | 'unavailable' | 'limited';
export type PreferredSpecies = 'dog' | 'cat' | 'both';
export type PreferredSize = 'small' | 'medium' | 'large' | 'any';

export interface FosterProfile {
  id: string;
  user_id: string;
  phone: string;
  address: string;
  housing_type: HousingType;
  has_yard: boolean;
  other_pets?: string;
  availability: Availability;
  preferred_species: PreferredSpecies;
  preferred_size: PreferredSize;
  experience?: string;
  created_at: string;
  updated_at: string;
}

export type PlacementStatus = 'active' | 'completed' | 'cancelled';

export interface Placement {
  id: string;
  listing_id: string;
  foster_id: string;
  start_date: string;
  expected_end_date?: string;
  actual_end_date?: string;
  status: PlacementStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Notification types
export type NotificationType =
  | 'application_status'
  | 'new_application'
  | 'donation_received'
  | 'matching_pet'
  | 'system';

export interface Notification {
  id: string;
  user_id: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  related_entity_type?: string;
  related_entity_id?: string;
  is_read: boolean;
  sent_via_email: boolean;
  created_at: string;
  read_at?: string;
}

// Search filters
export interface SearchFilters {
  species?: Species;
  breed?: string;
  age_min?: number;
  age_max?: number;
  location?: string;
  county_id?: number;
  sub_county_id?: number;
  size?: Size;
  keyword?: string;
}

// Admin types
export interface PlatformMetrics {
  total_pets_listed: number;
  adoptions_completed: number;
  pending_verifications: number;
  total_donations: number;
  active_fosters: number;
  total_users: number;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  created_at: string;
}

export type ReportType = 'adoption_trends' | 'donation_patterns' | 'platform_usage';
export type GroupBy = 'day' | 'week' | 'month' | 'year';

export interface ReportRequest {
  report_type: ReportType;
  start_date: string;
  end_date: string;
  group_by?: GroupBy;
}

export interface AdoptionTrendsReport {
  period: string;
  applications_submitted: number;
  applications_approved: number;
  applications_rejected: number;
  adoptions_completed: number;
}

export interface DonationPatternsReport {
  period: string;
  total_donations: number;
  total_amount: number;
  average_donation: number;
  anonymous_donations: number;
}

export interface PlatformUsageReport {
  total_users: number;
  new_users: number;
  active_users: number;
  total_listings: number;
  new_listings: number;
  total_applications: number;
  new_applications: number;
}

// API Response types
export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
