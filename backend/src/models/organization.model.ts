import { db } from '../database/connection';
import {
  OrganizationProfile,
  CreateOrganizationProfileDTO,
  UpdateOrganizationProfileDTO,
  VerificationDecisionDTO,
  Document,
  OrganizationType,
  VerificationStatus,
  SubscriptionTier,
} from '../types/organization';
import { DatabaseError, ValidationError } from '../utils/errors';


interface OrganizationProfileRow {
  id: string;
  user_id: string;
  organization_name: string;
  organization_type: string;
  registration_number: string | null;
  physical_address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  description: string | null;
  verification_status: string;
  verification_reason: string | null;
  verified_at: Date | null;
  verified_by: string | null;
  subscription_tier: string;
  created_at: Date;
  updated_at: Date;
}

interface DocumentRow {
  id: string;
  organization_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_at: Date;
}

export class OrganizationModel {
  /**
   * Create a new organization profile with pending verification status
   */
  static async create(profileData: CreateOrganizationProfileDTO): Promise<OrganizationProfile> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Create organization profile
      const profileQuery = `
        INSERT INTO organization_profiles (
          user_id, organization_name, organization_type, registration_number,
          physical_address, latitude, longitude, phone, description, verification_status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
        RETURNING id, user_id, organization_name, organization_type, registration_number,
                  physical_address, latitude, longitude, phone, description, verification_status, verification_reason,
                  verified_at, verified_by, subscription_tier, created_at, updated_at
      `;

      const profileResult = await client.query(profileQuery, [
        profileData.user_id,
        profileData.organization_name,
        profileData.organization_type,
        profileData.registration_number || null,
        profileData.physical_address,
        profileData.latitude || null,
        profileData.longitude || null,
        profileData.phone,
        profileData.description || null,
      ]);

      const profile = profileResult.rows[0];

      // Store document metadata (actual file storage would be handled by file upload service)
      if (profileData.documents && profileData.documents.length > 0) {
        const documentQuery = `
          INSERT INTO documents (organization_id, file_name, file_path, file_type, file_size)
          VALUES ($1, $2, $3, $4, $5)
        `;

        for (const doc of profileData.documents) {
          await client.query(documentQuery, [
            profile.id,
            doc.originalname,
            doc.path,
            doc.mimetype,
            doc.size,
          ]);
        }
      }

      await client.query('COMMIT');

      return this.mapToOrganizationProfile(profile);
    } catch (error) {
      await client.query('ROLLBACK');

      if ((error as any).code === '23505') {
        // Unique constraint violation
        throw new ValidationError('User already has an organization profile');
      }
      if ((error as any).code === '23503') {
        // Foreign key violation
        throw new ValidationError('User not found');
      }

      console.error('Failed to create organization profile:', error);
      throw new DatabaseError('Failed to create organization profile');
    } finally {
      client.release();
    }
  }

  /**
   * Find organization profile by ID
   */
  static async findById(id: string): Promise<OrganizationProfile | null> {
    try {
      const query = `
        SELECT id, user_id, organization_name, organization_type, registration_number,
               physical_address, phone, description, verification_status, verification_reason,
               verified_at, verified_by, subscription_tier, created_at, updated_at
        FROM organization_profiles
        WHERE id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToOrganizationProfile(result.rows[0]);
    } catch (error) {
      console.error('Failed to find organization profile by ID:', error);
      throw new DatabaseError('Failed to find organization profile');
    }
  }

  /**
   * Find organization profile by user ID
   */
  static async findByUserId(userId: string): Promise<OrganizationProfile | null> {
    try {
      const query = `
        SELECT id, user_id, organization_name, organization_type, registration_number,
               physical_address, phone, description, verification_status, verification_reason,
               verified_at, verified_by, subscription_tier, created_at, updated_at
        FROM organization_profiles
        WHERE user_id = $1
      `;

      const result = await db.query(query, [userId]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToOrganizationProfile(result.rows[0]);
    } catch (error) {
      console.error('Failed to find organization profile by user ID:', error);
      throw new DatabaseError('Failed to find organization profile');
    }
  }

  /**
   * Get all pending verification requests
   */
  static async getPendingVerifications(): Promise<OrganizationProfile[]> {
    try {
      const query = `
        SELECT id, user_id, organization_name, organization_type, registration_number,
               physical_address, phone, description, verification_status, verification_reason,
               verified_at, verified_by, subscription_tier, created_at, updated_at
        FROM organization_profiles
        WHERE verification_status = 'pending'
        ORDER BY created_at ASC
      `;

      const result = await db.query(query);

      return result.rows.map((row: OrganizationProfileRow) => this.mapToOrganizationProfile(row));
    } catch (error) {
      console.error('Failed to get pending verifications:', error);
      throw new DatabaseError('Failed to get pending verifications');
    }
  }

  /**
   * Find organizations by verification status
   */
  static async findByVerificationStatus(status: VerificationStatus): Promise<OrganizationProfile[]> {
    try {
      const query = `
        SELECT id, user_id, organization_name, organization_type, registration_number,
               physical_address, phone, description, verification_status, verification_reason,
               verified_at, verified_by, subscription_tier, created_at, updated_at
        FROM organization_profiles
        WHERE verification_status = $1
        ORDER BY created_at ASC
      `;

      const result = await db.query(query, [status]);

      return result.rows.map((row: OrganizationProfileRow) => this.mapToOrganizationProfile(row));
    } catch (error) {
      console.error('Failed to find organizations by verification status:', error);
      throw new DatabaseError('Failed to find organizations by verification status');
    }
  }

  /**
   * Get all verified organizations
   */
  static async getVerifiedOrganizations(filters?: {
    organization_type?: OrganizationType;
    search?: string;
  }): Promise<OrganizationProfile[]> {
    try {
      let query = `
        SELECT id, user_id, organization_name, organization_type, registration_number,
               physical_address, latitude, longitude, phone, description, verification_status, verification_reason,
               verified_at, verified_by, subscription_tier, created_at, updated_at
        FROM organization_profiles
        WHERE verification_status = 'verified'
      `;

      const params: unknown[] = [];
      let paramCount = 1;

      if (filters?.organization_type) {
        query += ` AND organization_type = $${paramCount}`;
        params.push(filters.organization_type);
        paramCount++;
      }

      if (filters?.search) {
        query += ` AND (organization_name ILIKE $${paramCount} OR description ILIKE $${paramCount})`;
        params.push(`%${filters.search}%`);
        paramCount++;
      }

      query += ` ORDER BY organization_name ASC`;

      const result = await db.query(query, params);

      return result.rows.map((row: OrganizationProfileRow) => this.mapToOrganizationProfile(row));
    } catch (error) {
      console.error('Failed to get verified organizations:', error);
      throw new DatabaseError('Failed to get verified organizations');
    }
  }

  /**
   * Update organization profile
   */
  static async update(id: string, updates: UpdateOrganizationProfileDTO): Promise<OrganizationProfile> {
    try {
      const fields: string[] = [];
      const values: unknown[] = [];
      let paramCount = 1;

      if (updates.organization_name !== undefined) {
        fields.push(`organization_name = $${paramCount++}`);
        values.push(updates.organization_name);
      }

      if (updates.organization_type !== undefined) {
        fields.push(`organization_type = $${paramCount++}`);
        values.push(updates.organization_type);
      }

      if (updates.registration_number !== undefined) {
        fields.push(`registration_number = $${paramCount++}`);
        values.push(updates.registration_number);
      }

      if (updates.physical_address !== undefined) {
        fields.push(`physical_address = $${paramCount++}`);
        values.push(updates.physical_address);
      }

      if (updates.phone !== undefined) {
        fields.push(`phone = $${paramCount++}`);
        values.push(updates.phone);
      }

      if (updates.description !== undefined) {
        fields.push(`description = $${paramCount++}`);
        values.push(updates.description);
      }

      if (updates.subscription_tier !== undefined) {
        fields.push(`subscription_tier = $${paramCount++}`);
        values.push(updates.subscription_tier);
      }

      if (fields.length === 0) {
        throw new ValidationError('No fields to update');
      }

      values.push(id);

      const query = `
        UPDATE organization_profiles
        SET ${fields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING id, user_id, organization_name, organization_type, registration_number,
                  physical_address, phone, description, verification_status, verification_reason,
                  verified_at, verified_by, subscription_tier, created_at, updated_at
      `;

      const result = await db.query(query, values);

      if (result.rows.length === 0) {
        throw new ValidationError('Organization profile not found');
      }

      return this.mapToOrganizationProfile(result.rows[0]);
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Failed to update organization profile:', error);
      throw new DatabaseError('Failed to update organization profile');
    }
  }

  /**
   * Review verification request (approve or reject)
   */
  static async reviewVerification(
    profileId: string,
    decision: VerificationDecisionDTO
  ): Promise<OrganizationProfile> {
    try {
      const newStatus = decision.decision === 'approve' ? 'verified' : 'rejected';

      const query = `
        UPDATE organization_profiles
        SET 
          verification_status = $1,
          verification_reason = $2,
          verified_at = $3,
          verified_by = $4
        WHERE id = $5 AND verification_status = 'pending'
        RETURNING id, user_id, organization_name, organization_type, registration_number,
                  physical_address, phone, description, verification_status, verification_reason,
                  verified_at, verified_by, subscription_tier, created_at, updated_at
      `;

      const result = await db.query(query, [
        newStatus,
        decision.reason || null,
        decision.decision === 'approve' ? new Date() : null,
        decision.admin_id,
        profileId,
      ]);

      if (result.rows.length === 0) {
        throw new ValidationError('Organization profile not found or already reviewed');
      }

      return this.mapToOrganizationProfile(result.rows[0]);
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Failed to review verification:', error);
      throw new DatabaseError('Failed to review verification');
    }
  }

  /**
   * Get documents for an organization
   */
  static async getDocuments(organizationId: string): Promise<Document[]> {
    try {
      const query = `
        SELECT id, organization_id, file_name, file_path, file_type, file_size, uploaded_at
        FROM documents
        WHERE organization_id = $1
        ORDER BY uploaded_at DESC
      `;

      const result = await db.query(query, [organizationId]);

      return result.rows.map((row: DocumentRow) => this.mapToDocument(row));
    } catch (error) {
      console.error('Failed to get documents:', error);
      throw new DatabaseError('Failed to get documents');
    }
  }

  /**
   * Map database row to OrganizationProfile interface
   */
  private static mapToOrganizationProfile(row: OrganizationProfileRow): OrganizationProfile {
    return {
      id: row.id,
      user_id: row.user_id,
      organization_name: row.organization_name,
      organization_type: row.organization_type as OrganizationType,
      registration_number: row.registration_number || undefined,
      physical_address: row.physical_address,
      latitude: row.latitude ? Number(row.latitude) : undefined,
      longitude: row.longitude ? Number(row.longitude) : undefined,
      phone: row.phone,
      description: row.description || undefined,
      verification_status: row.verification_status as VerificationStatus,
      verification_reason: row.verification_reason || undefined,
      verified_at: row.verified_at || undefined,
      verified_by: row.verified_by || undefined,
      subscription_tier: row.subscription_tier as SubscriptionTier,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Map database row to Document interface
   */
  private static mapToDocument(row: DocumentRow): Document {
    return {
      id: row.id,
      organization_id: row.organization_id,
      file_name: row.file_name,
      file_path: row.file_path,
      file_type: row.file_type,
      file_size: row.file_size,
      uploaded_at: row.uploaded_at,
    };
  }
}
