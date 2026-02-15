/**
 * User Role Enum
 */
export enum UserRole {
  ADOPTER = 'adopter',
  SHELTER_STAFF = 'shelter_staff',
  RESCUER = 'rescuer',
  FOSTER = 'foster',
  ADMIN = 'admin',
}

export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: UserRole;
  oauth_provider?: string | null;
  oauth_provider_id?: string | null;
  avatar_url?: string | null;
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
  is_email_verified: boolean;
}

export interface CreateUserDTO {
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  oauth_provider?: string | null;
  oauth_provider_id?: string | null;
  avatar_url?: string | null;
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
  is_email_verified: boolean;
}
