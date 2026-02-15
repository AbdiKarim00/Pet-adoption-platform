/**
 * Organization Type Enum
 */
export enum OrganizationType {
  SHELTER = 'shelter',
  NGO = 'ngo',
  INDEPENDENT_RESCUER = 'independent_rescuer',
}

/**
 * Verification Status Enum
 */
export enum VerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

/**
 * Subscription Tier Enum
 */
export enum SubscriptionTier {
  FREE = 'free',
  BASIC = 'basic',
  PREMIUM = 'premium',
}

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
  verified_at?: Date;
  verified_by?: string;
  subscription_tier: SubscriptionTier;
  created_at: Date;
  updated_at: Date;
}

export interface CreateOrganizationProfileDTO {
  user_id: string;
  organization_name: string;
  organization_type: OrganizationType;
  registration_number?: string;
  physical_address: string;
  latitude?: number;
  longitude?: number;
  phone: string;
  description?: string;
  documents: Express.Multer.File[];
}

export interface UpdateOrganizationProfileDTO {
  organization_name?: string;
  organization_type?: OrganizationType;
  registration_number?: string;
  physical_address?: string;
  phone?: string;
  description?: string;
  subscription_tier?: SubscriptionTier;
}

export interface VerificationDecisionDTO {
  decision: 'approve' | 'reject';
  reason?: string;
  admin_id: string;
}

export interface Document {
  id: string;
  organization_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_at: Date;
}
