/**
 * Application Status Enum
 */
export enum ApplicationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface Application {
  id: string;
  adopter_id: string;
  listing_id: string;
  contact_phone: string;
  housing_situation: string;
  pet_experience: string;
  reference_info?: string;
  status: ApplicationStatus;
  review_reason?: string;
  reviewed_by?: string;
  reviewed_at?: Date;
  priority_level: number;
  queue_position?: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateApplicationDTO {
  adopter_id: string;
  listing_id: string;
  contact_phone: string;
  housing_situation: string;
  pet_experience: string;
  reference_info?: string;
}

export interface ReviewApplicationDTO {
  status: ApplicationStatus.APPROVED | ApplicationStatus.REJECTED;
  review_reason?: string;
  reviewed_by: string;
}

export interface ApplicationWithDetails extends Application {
  adopter_name: string;
  adopter_email: string;
  pet_name: string;
  pet_species: string;
  organization_name: string;
}
