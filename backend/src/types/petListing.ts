import { PetSpecies, PetSize } from './foster';

/**
 * Pet Gender Enum
 */
export enum PetGender {
  MALE = 'male',
  FEMALE = 'female',
}

/**
 * Listing Status Enum
 */
export enum ListingStatus {
  AVAILABLE = 'available',
  PENDING = 'pending',
  ADOPTED = 'adopted',
  FOSTERED = 'fostered',
}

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
  name: string;
  species: PetSpecies;
  breed?: string;
  age_years?: number;
  age_months?: number;
  size?: PetSize;
  gender?: PetGender;
  description: string;
  location: string;
  county_id?: number;
  sub_county_id?: number;
  status: ListingStatus;
  is_featured: boolean;
  featured_until?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface Photo {
  id: string;
  listing_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  display_order: number;
  uploaded_at: Date;
}

export interface CreatePetListingDTO {
  organization_id: string;
  name: string;
  species: PetSpecies;
  breed?: string;
  age_years?: number;
  age_months?: number;
  size?: PetSize;
  gender?: PetGender;
  description: string;
  location: string;
  county_id?: number;
  sub_county_id?: number;
  photos: Express.Multer.File[];
}

export interface UpdatePetListingDTO {
  name?: string;
  species?: PetSpecies;
  breed?: string;
  age_years?: number;
  age_months?: number;
  size?: PetSize;
  gender?: PetGender;
  description?: string;
  location?: string;
  county_id?: number;
  sub_county_id?: number;
  status?: ListingStatus;
}

export interface ListingHistory {
  id: string;
  listing_id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by: string;
  changed_at: Date;
}

export interface SearchFilters {
  species?: PetSpecies;
  breed?: string;
  age_min?: number; // in months
  age_max?: number; // in months
  location?: string;
  county_id?: number;
  sub_county_id?: number;
  size?: PetSize;
  keyword?: string;
  page?: number;
  limit?: number;
}

export interface PetListingWithOrganization extends PetListing {
  organization_name: string;
  organization_type: string;
  organization_phone: string;
  county_name?: string;
  sub_county_name?: string;
}
