/**
 * Database Row Types
 * Defines types for database query results
 */

/**
 * Generic database row
 */
export interface DatabaseRow {
  [key: string]: unknown;
}

/**
 * User row from database
 */
export interface UserRow extends DatabaseRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: string;
  is_active: boolean;
  is_email_verified: boolean;
  avatar_url?: string;
  oauth_provider?: string;
  oauth_id?: string;
  created_at: Date;
  updated_at: Date;
  last_login_at?: Date;
  last_login_ip?: string;
}

/**
 * Application row from database
 */
export interface ApplicationRow extends DatabaseRow {
  id: string;
  adopter_id: string;
  listing_id: string;
  contact_phone: string;
  housing_situation: string;
  pet_experience: string;
  reference_info: string;
  status: string;
  review_reason?: string;
  reviewed_by?: string;
  reviewed_at?: Date;
  priority_level: number;
  queue_position?: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  // Extended properties for ApplicationWithDetails
  adopter_name?: string;
  adopter_email?: string;
  pet_name?: string;
  pet_species?: string;
  organization_name?: string;
}

/**
 * Pet listing row from database
 */
export interface PetListingRow extends DatabaseRow {
  id: string;
  organization_id: string;
  name: string;
  species: string;
  breed: string;
  age_years: number;
  age_months: number;
  size: string;
  gender: string;
  description: string;
  location: string;
  status: string;
  is_featured: boolean;
  featured_until?: Date;
  county_id?: string;
  sub_county_id?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Organization profile row from database
 */
export interface OrganizationProfileRow extends DatabaseRow {
  id: string;
  user_id: string;
  organization_name: string;
  organization_type: string;
  phone: string;
  email: string;
  website?: string;
  description?: string;
  verification_status: string;
  verified_at?: Date;
  verified_by?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Health record row from database
 */
export interface HealthRecordRow extends DatabaseRow {
  id: string;
  listing_id: string;
  vaccination_status: string;
  last_checkup_date: Date;
  medical_notes?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Donation row from database
 */
export interface DonationRow extends DatabaseRow {
  id: string;
  donor_id?: string;
  listing_id?: string;
  organization_id?: string;
  amount: number;
  currency: string;
  status: string;
  payment_method: string;
  transaction_id?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Foster profile row from database
 */
export interface FosterProfileRow extends DatabaseRow {
  id: string;
  user_id: string;
  experience_level: string;
  availability: string;
  max_animals: number;
  special_requirements?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Placement row from database
 */
export interface PlacementRow extends DatabaseRow {
  id: string;
  listing_id: string;
  foster_id: string;
  start_date: Date;
  end_date?: Date;
  status: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

/**
 * Notification row from database
 */
export interface NotificationRow extends DatabaseRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  read_at?: Date;
  created_at: Date;
}

/**
 * Refresh token row from database
 */
export interface RefreshTokenRow extends DatabaseRow {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  created_at: Date;
  revoked_at?: Date;
  revoked_by?: string;
  revoke_reason?: string;
  ip_address?: string;
  user_agent?: string;
  last_used_at?: Date;
}

/**
 * Session row from database
 */
export interface SessionRow extends DatabaseRow {
  id: string;
  user_id: string;
  ip_address: string;
  user_agent: string;
  device_fingerprint: string;
  created_at: Date;
  last_activity_at: Date;
  revoked_at?: Date;
  revoke_reason?: string;
}

/**
 * Audit log row from database
 */
export interface AuditLogRow extends DatabaseRow {
  id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  changes?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: Date;
}

/**
 * File access log row from database
 */
export interface FileAccessLogRow extends DatabaseRow {
  id: string;
  user_id: string;
  file_path: string;
  action: string;
  success: boolean;
  reason?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: Date;
}

/**
 * Query result wrapper
 */
export interface QueryResult<T extends DatabaseRow = DatabaseRow> {
  rows: T[];
  rowCount: number;
}

/**
 * Type guard for database rows
 */
export function isDatabaseRow(value: unknown): value is DatabaseRow {
  return typeof value === 'object' && value !== null;
}

/**
 * Type guard for user rows
 */
export function isUserRow(value: unknown): value is UserRow {
  if (!isDatabaseRow(value)) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    typeof row.email === 'string' &&
    typeof row.name === 'string' &&
    typeof row.password_hash === 'string' &&
    typeof row.role === 'string'
  );
}

/**
 * Type guard for application rows
 */
export function isApplicationRow(value: unknown): value is ApplicationRow {
  if (!isDatabaseRow(value)) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    typeof row.adopter_id === 'string' &&
    typeof row.listing_id === 'string'
  );
}

/**
 * Type guard for pet listing rows
 */
export function isPetListingRow(value: unknown): value is PetListingRow {
  if (!isDatabaseRow(value)) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    typeof row.organization_id === 'string' &&
    typeof row.name === 'string'
  );
}
