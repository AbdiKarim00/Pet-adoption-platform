import { db } from '../database/connection';
import {
  Application,
  CreateApplicationDTO,
  ReviewApplicationDTO,
  ApplicationWithDetails,
  ApplicationStatus
} from '../types/application';
import { DatabaseError, ValidationError } from '../utils/errors';
import { ApplicationRow } from '../types/database';

export class ApplicationModel {
  /**
   * Create a new adoption application
   */
  static async create(applicationData: CreateApplicationDTO): Promise<Application> {
    try {
      const query = `
        INSERT INTO applications (
          adopter_id, 
          listing_id, 
          contact_phone, 
          housing_situation, 
          pet_experience, 
          reference_info
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING 
          id, adopter_id, listing_id, contact_phone, housing_situation, 
          pet_experience, reference_info, status, review_reason, reviewed_by, 
          reviewed_at, priority_level, is_active, created_at, updated_at
      `;

      const result = await db.query(query, [
        applicationData.adopter_id,
        applicationData.listing_id,
        applicationData.contact_phone,
        applicationData.housing_situation,
        applicationData.pet_experience,
        applicationData.reference_info || null,
      ]);

      return this.mapToApplication(result.rows[0]);
    } catch (error: unknown) {
      const dbError = error as { code?: string; message?: string };
      if (dbError.code === '23505') {
        throw new ValidationError('You have already submitted an application for this pet');
      }
      if (dbError.code === '23503') {
        throw new ValidationError('Invalid adopter or listing ID');
      }
      console.error('Failed to create application:', error);
      throw new DatabaseError('Failed to create application');
    }
  }

  /**
   * Find application by ID
   */
  static async findById(id: string): Promise<Application | null> {
    try {
      const query = `
        SELECT 
          id, adopter_id, listing_id, contact_phone, housing_situation, 
          pet_experience, reference_info, status, review_reason, reviewed_by, 
          reviewed_at, priority_level, is_active,
          get_application_queue_position(id) as queue_position,
          created_at, updated_at
        FROM applications
        WHERE id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToApplication(result.rows[0]);
    } catch (error: unknown) {
      console.error('Failed to find application by ID:', error);
      throw new DatabaseError('Failed to find application');
    }
  }

  /**
   * Find application by ID with detailed information
   */
  static async findByIdWithDetails(id: string): Promise<ApplicationWithDetails | null> {
    try {
      const query = `
        SELECT 
          a.id, a.adopter_id, a.listing_id, a.contact_phone, a.housing_situation, 
          a.pet_experience, a.reference_info, a.status, a.review_reason, a.reviewed_by, 
          a.reviewed_at, a.priority_level, a.is_active,
          get_application_queue_position(a.id) as queue_position,
          a.created_at, a.updated_at,
          u.name as adopter_name,
          u.email as adopter_email,
          pl.name as pet_name,
          pl.species as pet_species,
          op.organization_name
        FROM applications a
        JOIN users u ON a.adopter_id = u.id
        JOIN pet_listings pl ON a.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE a.id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToApplicationWithDetails(result.rows[0]);
    } catch (error: unknown) {
      console.error('Failed to find application with details:', error);
      throw new DatabaseError('Failed to find application');
    }
  }

  /**
   * Get all applications for a specific listing
   */
  static async findByListingId(listingId: string): Promise<ApplicationWithDetails[]> {
    try {
      const query = `
        SELECT 
          a.id, a.adopter_id, a.listing_id, a.contact_phone, a.housing_situation, 
          a.pet_experience, a.reference_info, a.status, a.review_reason, a.reviewed_by, 
          a.reviewed_at, a.priority_level, a.is_active,
          get_application_queue_position(a.id) as queue_position,
          a.created_at, a.updated_at,
          u.name as adopter_name,
          u.email as adopter_email,
          pl.name as pet_name,
          pl.species as pet_species,
          op.organization_name
        FROM applications a
        JOIN users u ON a.adopter_id = u.id
        JOIN pet_listings pl ON a.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE a.listing_id = $1
        ORDER BY a.priority_level DESC, a.created_at ASC
      `;

      const result = await db.query(query, [listingId]);

      return result.rows.map((row: ApplicationRow) => this.mapToApplicationWithDetails(row));
    } catch (error: unknown) {
      console.error('Failed to find applications by listing ID:', error);
      throw new DatabaseError('Failed to find applications');
    }
  }

  /**
   * Update application priority
   */
  static async updatePriority(applicationId: string, priority: number): Promise<void> {
    try {
      const query = 'UPDATE applications SET priority_level = $1 WHERE id = $2';
      await db.query(query, [priority, applicationId]);
    } catch (error: unknown) {
      console.error('Failed to update application priority:', error);
      throw new DatabaseError('Failed to update priority');
    }
  }

  /**
   * Get all applications by a specific adopter
   */
  static async findByAdopterId(adopterId: string): Promise<ApplicationWithDetails[]> {
    try {
      const query = `
        SELECT 
          a.id, a.adopter_id, a.listing_id, a.contact_phone, a.housing_situation, 
          a.pet_experience, a.reference_info, a.status, a.review_reason, a.reviewed_by, 
          a.reviewed_at, a.priority_level, a.is_active,
          get_application_queue_position(a.id) as queue_position,
          a.created_at, a.updated_at,
          u.name as adopter_name,
          u.email as adopter_email,
          pl.name as pet_name,
          pl.species as pet_species,
          op.organization_name
        FROM applications a
        JOIN users u ON a.adopter_id = u.id
        JOIN pet_listings pl ON a.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE a.adopter_id = $1
        ORDER BY a.created_at DESC
      `;

      const result = await db.query(query, [adopterId]);

      return result.rows.map((row: ApplicationRow) => this.mapToApplicationWithDetails(row));
    } catch (error: unknown) {
      console.error('Failed to find applications by adopter ID:', error);
      throw new DatabaseError('Failed to find applications');
    }
  }

  /**
   * Review an application (approve or reject)
   */
  static async review(
    applicationId: string,
    reviewData: ReviewApplicationDTO
  ): Promise<Application> {
    try {
      const query = `
        UPDATE applications
        SET 
          status = $1,
          review_reason = $2,
          reviewed_by = $3,
          reviewed_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING 
          id, adopter_id, listing_id, contact_phone, housing_situation, 
          pet_experience, reference_info, status, review_reason, reviewed_by, 
          reviewed_at, priority_level, is_active, created_at, updated_at
      `;

      const result = await db.query(query, [
        reviewData.status,
        reviewData.review_reason || null,
        reviewData.reviewed_by,
        applicationId,
      ]);

      if (result.rows.length === 0) {
        throw new ValidationError('Application not found');
      }

      return this.mapToApplication(result.rows[0]);
    } catch (error: unknown) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Failed to review application:', error);
      throw new DatabaseError('Failed to review application');
    }
  }

  /**
   * Check if a listing has an approved application
   */
  static async hasApprovedApplication(listingId: string): Promise<boolean> {
    try {
      const query = `
        SELECT COUNT(*) as count
        FROM applications
        WHERE listing_id = $1 AND status = 'approved'
      `;

      const result = await db.query(query, [listingId]);

      return parseInt(result.rows[0].count) > 0;
    } catch (error: unknown) {
      console.error('Failed to check for approved application:', error);
      throw new DatabaseError('Failed to check application status');
    }
  }

  /**
   * Check if an adopter has already applied for a listing
   */
  static async hasExistingApplication(
    adopterId: string,
    listingId: string
  ): Promise<boolean> {
    try {
      const query = `
        SELECT COUNT(*) as count
        FROM applications
        WHERE adopter_id = $1 AND listing_id = $2
      `;

      const result = await db.query(query, [adopterId, listingId]);

      return parseInt(result.rows[0].count) > 0;
    } catch (error: unknown) {
      console.error('Failed to check for existing application:', error);
      throw new DatabaseError('Failed to check application status');
    }
  }

  /**
   * Map database row to Application interface
   */
  private static mapToApplication(row: ApplicationRow): Application {
    return {
      id: row.id,
      adopter_id: row.adopter_id,
      listing_id: row.listing_id,
      contact_phone: row.contact_phone,
      housing_situation: row.housing_situation,
      pet_experience: row.pet_experience,
      reference_info: row.reference_info,
      status: row.status as ApplicationStatus,
      review_reason: row.review_reason,
      reviewed_by: row.reviewed_by,
      reviewed_at: row.reviewed_at,
      priority_level: row.priority_level,
      is_active: row.is_active,
      queue_position: row.queue_position,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Map database row to ApplicationWithDetails interface
   */
  private static mapToApplicationWithDetails(row: ApplicationRow): ApplicationWithDetails {
    return {
      ...this.mapToApplication(row),
      adopter_name: row.adopter_name ?? '',
      adopter_email: row.adopter_email ?? '',
      pet_name: row.pet_name ?? '',
      pet_species: row.pet_species ?? '',
      organization_name: row.organization_name ?? '',
    };
  }
}
