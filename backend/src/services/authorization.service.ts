import { db } from '../database/connection';
import { UserRole } from '../types/user';
import logger from '../utils/logger';

/**
 * Service for handling authorization checks
 * Implements contact information access control per Requirement 12.4
 */
export class AuthorizationService {
  /**
   * Check if a user can access application details (including contact information)
   * Access is granted to:
   * - The adopter who submitted the application
   * - The shelter/rescuer who owns the listing
   * - Administrators
   */
  static async canAccessApplicationDetails(
    userId: string,
    userRole: UserRole,
    applicationId: string
  ): Promise<boolean> {
    try {
      // Admins can access all applications
      if (userRole === 'admin') {
        return true;
      }

      const query = `
        SELECT 
          a.adopter_id,
          pl.organization_id,
          op.user_id as organization_user_id
        FROM applications a
        JOIN pet_listings pl ON a.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE a.id = $1
      `;

      const result = await db.query(query, [applicationId]);

      if (result.rows.length === 0) {
        return false;
      }

      const { adopter_id, organization_user_id } = result.rows[0];

      // User is the adopter
      if (adopter_id === userId) {
        return true;
      }

      // User owns the organization that owns the listing
      if (organization_user_id === userId) {
        return true;
      }

      return false;
    } catch (error: any) {
      logger.error('Failed to check application access', {
        error: error.message,
        userId,
        applicationId,
      });
      return false;
    }
  }

  /**
   * Check if a user can access applications for a specific listing
   * Access is granted to:
   * - The shelter/rescuer who owns the listing
   * - Administrators
   */
  static async canAccessListingApplications(
    userId: string,
    userRole: UserRole,
    listingId: string
  ): Promise<boolean> {
    try {
      // Admins can access all applications
      if (userRole === 'admin') {
        return true;
      }

      const query = `
        SELECT op.user_id as organization_user_id
        FROM pet_listings pl
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE pl.id = $1
      `;

      const result = await db.query(query, [listingId]);

      if (result.rows.length === 0) {
        return false;
      }

      const { organization_user_id } = result.rows[0];

      // User owns the organization that owns the listing
      return organization_user_id === userId;
    } catch (error) {
      console.error('Failed to check listing applications access:', error);
      return false;
    }
  }

  /**
   * Check if a user can review an application
   * Access is granted to:
   * - The shelter/rescuer who owns the listing
   * - Administrators
   */
  static async canReviewApplication(
    userId: string,
    userRole: UserRole,
    applicationId: string
  ): Promise<boolean> {
    try {
      // Admins can review all applications
      if (userRole === 'admin') {
        return true;
      }

      const query = `
        SELECT op.user_id as organization_user_id
        FROM applications a
        JOIN pet_listings pl ON a.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE a.id = $1
      `;

      const result = await db.query(query, [applicationId]);

      if (result.rows.length === 0) {
        return false;
      }

      const { organization_user_id } = result.rows[0];

      // User owns the organization that owns the listing
      return organization_user_id === userId;
    } catch (error) {
      console.error('Failed to check application review access:', error);
      return false;
    }
  }

  /**
   * Check if a user can access foster profile details (including contact information)
   * Access is granted to:
   * - The foster themselves
   * - Shelter/rescuer staff who have an active placement with the foster
   * - Administrators
   */
  static async canAccessFosterDetails(
    userId: string,
    userRole: UserRole,
    fosterProfileId: string
  ): Promise<boolean> {
    try {
      // Admins can access all foster profiles
      if (userRole === 'admin') {
        return true;
      }

      const query = `
        SELECT fp.user_id as foster_user_id
        FROM foster_profiles fp
        WHERE fp.id = $1
      `;

      const result = await db.query(query, [fosterProfileId]);

      if (result.rows.length === 0) {
        return false;
      }

      const { foster_user_id } = result.rows[0];

      // User is the foster
      if (foster_user_id === userId) {
        return true;
      }

      // Check if user's organization has an active placement with this foster
      const placementQuery = `
        SELECT COUNT(*) as count
        FROM placements p
        JOIN pet_listings pl ON p.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE p.foster_id = $1 
          AND op.user_id = $2 
          AND p.status = 'active'
      `;

      const placementResult = await db.query(placementQuery, [fosterProfileId, userId]);

      return parseInt(placementResult.rows[0].count) > 0;
    } catch (error) {
      console.error('Failed to check foster details access:', error);
      return false;
    }
  }

  /**
   * Check if a user can access user profile contact information
   * Access is granted to:
   * - The user themselves
   * - Administrators
   * - Shelter/rescuer staff for approved applications
   */
  static async canAccessUserContactInfo(
    requestingUserId: string,
    requestingUserRole: UserRole,
    targetUserId: string
  ): Promise<boolean> {
    try {
      // Admins can access all user info
      if (requestingUserRole === 'admin') {
        return true;
      }

      // User can access their own info
      if (requestingUserId === targetUserId) {
        return true;
      }

      // Check if requesting user's organization has an approved application from target user
      const query = `
        SELECT COUNT(*) as count
        FROM applications a
        JOIN pet_listings pl ON a.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE a.adopter_id = $1 
          AND op.user_id = $2 
          AND a.status = 'approved'
      `;

      const result = await db.query(query, [targetUserId, requestingUserId]);

      return parseInt(result.rows[0].count) > 0;
    } catch (error) {
      console.error('Failed to check user contact info access:', error);
      return false;
    }
  }
  /**
   * Check if a user can manage a specific pet listing (edit, create placement, etc.)
   */
  static async canManageListing(
    userId: string,
    userRole: UserRole,
    listingId: string
  ): Promise<boolean> {
    try {
      if (userRole === 'admin') return true;

      const query = `
        SELECT op.user_id as organization_user_id
        FROM pet_listings pl
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE pl.id = $1
      `;

      const result = await db.query(query, [listingId]);
      if (result.rows.length === 0) return false;

      return result.rows[0].organization_user_id === userId;
    } catch (error) {
      console.error('Failed to check listing management permission:', error);
      return false;
    }
  }

  /**
   * Check if a user can manage a specific placement
   */
  static async canManagePlacement(
    userId: string,
    userRole: UserRole,
    placementId: string
  ): Promise<boolean> {
    try {
      if (userRole === 'admin') return true;

      const query = `
        SELECT op.user_id as organization_user_id
        FROM placements p
        JOIN pet_listings pl ON p.listing_id = pl.id
        JOIN organization_profiles op ON pl.organization_id = op.id
        WHERE p.id = $1
      `;

      const result = await db.query(query, [placementId]);
      if (result.rows.length === 0) return false;

      return result.rows[0].organization_user_id === userId;
    } catch (error) {
      console.error('Failed to check placement management permission:', error);
      return false;
    }
  }
}
