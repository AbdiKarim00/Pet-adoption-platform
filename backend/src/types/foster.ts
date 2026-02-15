/**
 * Foster Availability Enum
 */
export enum FosterAvailability {
  AVAILABLE = 'available',
  UNAVAILABLE = 'unavailable',
  LIMITED = 'limited',
}

/**
 * Placement Status Enum
 */
export enum PlacementStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

/**
 * Pet Species Enum
 */
export enum PetSpecies {
  DOG = 'dog',
  CAT = 'cat',
}

/**
 * Pet Size Enum
 */
export enum PetSize {
  SMALL = 'small',
  MEDIUM = 'medium',
  LARGE = 'large',
}

export enum HousingType {
  HOUSE = 'house',
  APARTMENT = 'apartment',
  OTHER = 'other',
}

export interface FosterProfile {
  id: string;
  user_id: string;
  phone: string;
  address: string;
  housing_type: HousingType;
  has_yard: boolean;
  other_pets?: string;
  availability: FosterAvailability;
  preferred_species?: PetSpecies | 'both';
  preferred_size?: PetSize | 'any';
  experience?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Placement {
  id: string;
  listing_id: string;
  foster_id: string;
  start_date: Date;
  expected_end_date?: Date;
  actual_end_date?: Date;
  status: PlacementStatus;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateFosterProfileDTO {
  user_id: string;
  phone: string;
  address: string;
  housing_type: HousingType;
  has_yard: boolean;
  other_pets?: string;
  availability: FosterAvailability;
  preferred_species?: PetSpecies | 'both';
  preferred_size?: PetSize | 'any';
  experience?: string;
}

export interface UpdateFosterProfileDTO {
  phone?: string;
  address?: string;
  housing_type?: HousingType;
  has_yard?: boolean;
  other_pets?: string;
  availability?: FosterAvailability;
  preferred_species?: PetSpecies | 'both';
  preferred_size?: PetSize | 'any';
  experience?: string;
}

export interface FosterSearchCriteria {
  location?: string;
  availability?: FosterAvailability;
  preferred_species?: PetSpecies | 'both';
  preferred_size?: PetSize | 'any';
  has_yard?: boolean;
}

export interface CreatePlacementDTO {
  listing_id: string;
  foster_id: string;
  start_date: Date;
  expected_end_date?: Date;
  notes?: string;
}

export interface UpdatePlacementDTO {
  expected_end_date?: Date;
  actual_end_date?: Date;
  status?: PlacementStatus;
  notes?: string;
}

export interface FosterProfileWithHistory extends FosterProfile {
  total_placements: number;
  active_placements: number;
  completed_placements: number;
  total_days_fostered: number;
}

export interface PlacementWithDetails extends Placement {
  foster_name: string;
  foster_phone: string;
  foster_address: string;
  pet_name: string;
  pet_species: PetSpecies;
  organization_name: string;
}
