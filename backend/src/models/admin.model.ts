import { db } from '../database/connection';
import {
  PlatformMetrics,
  AdoptionTrendsReport,
  DonationPatternsReport,
  PlatformUsageReport,
  AdoptionTrendData,
  DonationPatternData,
  PlatformUsageData,
} from '../types/admin';
import { DatabaseError } from '../utils/errors';
import Logger from '../utils/logger';

export class AdminModel {
  /**
   * Get platform metrics for the dashboard
   */
  static async getPlatformMetrics(): Promise<PlatformMetrics> {
    try {
      // ... queries ...
      const query = `
        SELECT
          (SELECT COUNT(*) FROM pet_listings) as total_pets_listed,
          (SELECT COUNT(*) FROM pet_listings WHERE status = 'adopted') as adoptions_completed,
          (SELECT COUNT(*) FROM organization_profiles WHERE verification_status = 'pending') as pending_verifications,
          (SELECT COUNT(*) FROM donations WHERE status = 'completed') as total_donations,
          (SELECT COALESCE(SUM(amount), 0) FROM donations WHERE status = 'completed') as total_donation_amount,
          (SELECT COUNT(*) FROM foster_profiles WHERE availability = 'available') as active_fosters,
          (SELECT COUNT(*) FROM applications) as total_applications,
          (SELECT COUNT(*) FROM applications WHERE status = 'pending') as pending_applications,
          (SELECT COUNT(*) FROM organization_profiles WHERE verification_status = 'verified') as total_organizations
      `;

      const result = await db.query(query);
      const row = result.rows[0];

      return {
        total_pets_listed: parseInt(row.total_pets_listed),
        adoptions_completed: parseInt(row.adoptions_completed),
        pending_verifications: parseInt(row.pending_verifications),
        total_donations: parseInt(row.total_donations),
        total_donation_amount: parseFloat(row.total_donation_amount),
        active_fosters: parseInt(row.active_fosters),
        total_applications: parseInt(row.total_applications),
        pending_applications: parseInt(row.pending_applications),
        total_organizations: parseInt(row.total_organizations),
      };
    } catch (error: any) {
      Logger.error(`Failed to get platform metrics: ${error}`);
      throw new DatabaseError('Failed to get platform metrics');
    }
  }

  /**
   * Generate adoption trends report
   */
  static async generateAdoptionTrendsReport(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month' = 'month'
  ): Promise<AdoptionTrendsReport> {
    try {
      let dateFormat: string;
      switch (groupBy) {
        case 'day':
          dateFormat = 'YYYY-MM-DD';
          break;
        case 'week':
          dateFormat = 'IYYY-IW';
          break;
        case 'month':
        default:
          dateFormat = 'YYYY-MM';
          break;
      }

      const query = `
        SELECT 
          TO_CHAR(updated_at, $1) as period,
          COUNT(*) as count
        FROM pet_listings
        WHERE status = 'adopted'
          AND updated_at >= $2
          AND updated_at <= $3
        GROUP BY period
        ORDER BY period ASC
      `;

      const result = await db.query(query, [dateFormat, startDate, endDate]);

      const data: AdoptionTrendData[] = result.rows.map((row: any) => ({
        period: row.period,
        count: parseInt(row.count),
      }));

      const total_adoptions = data.reduce((sum, item) => sum + item.count, 0);

      return {
        report_type: 'adoption_trends',
        start_date: startDate,
        end_date: endDate,
        data,
        total_adoptions,
      };
    } catch (error: any) {
      Logger.error(`Failed to generate adoption trends report: ${error}`);
      throw new DatabaseError('Failed to generate adoption trends report');
    }
  }

  /**
   * Generate donation patterns report
   */
  static async generateDonationPatternsReport(
    startDate: Date,
    endDate: Date,
    groupBy: 'day' | 'week' | 'month' = 'month'
  ): Promise<DonationPatternsReport> {
    try {
      let dateFormat: string;
      switch (groupBy) {
        case 'day':
          dateFormat = 'YYYY-MM-DD';
          break;
        case 'week':
          dateFormat = 'IYYY-IW';
          break;
        case 'month':
        default:
          dateFormat = 'YYYY-MM';
          break;
      }

      const query = `
        SELECT 
          TO_CHAR(created_at, $1) as period,
          COUNT(*) as donation_count,
          COALESCE(SUM(amount), 0) as total_amount,
          COALESCE(AVG(amount), 0) as average_amount
        FROM donations
        WHERE status = 'completed'
          AND created_at >= $2
          AND created_at <= $3
        GROUP BY period
        ORDER BY period ASC
      `;

      const result = await db.query(query, [dateFormat, startDate, endDate]);

      const data: DonationPatternData[] = result.rows.map((row: any) => ({
        period: row.period,
        total_amount: parseFloat(row.total_amount),
        donation_count: parseInt(row.donation_count),
        average_amount: parseFloat(row.average_amount),
      }));

      const total_amount = data.reduce((sum, item) => sum + item.total_amount, 0);
      const total_donations = data.reduce((sum, item) => sum + item.donation_count, 0);

      return {
        report_type: 'donation_patterns',
        start_date: startDate,
        end_date: endDate,
        data,
        total_amount,
        total_donations,
      };
    } catch (error: any) {
      Logger.error(`Failed to generate donation patterns report: ${error}`);
      throw new DatabaseError('Failed to generate donation patterns report');
    }
  }

  /**
   * Generate platform usage report
   */
  static async generatePlatformUsageReport(startDate: Date, endDate: Date): Promise<PlatformUsageReport> {
    try {
      // Get total users
      const usersQuery = `
        SELECT COUNT(*) as count 
        FROM users 
        WHERE created_at >= $1 AND created_at <= $2 AND is_active = true
      `;
      const usersResult = await db.query(usersQuery, [startDate, endDate]);
      const total_users = parseInt(usersResult.rows[0].count);

      // Get users by role
      const roleQuery = `
        SELECT role, COUNT(*) as count 
        FROM users 
        WHERE created_at >= $1 AND created_at <= $2 AND is_active = true
        GROUP BY role
      `;
      const roleResult = await db.query(roleQuery, [startDate, endDate]);
      const users_by_role: Record<string, number> = {};
      roleResult.rows.forEach((row: any) => {
        users_by_role[row.role] = parseInt(row.count);
      });

      // Get active listings
      const activeListingsQuery = `
        SELECT COUNT(*) as count 
        FROM pet_listings 
        WHERE status = 'available'
      `;
      const activeListingsResult = await db.query(activeListingsQuery);
      const active_listings = parseInt(activeListingsResult.rows[0].count);

      // Get featured listings
      const featuredQuery = `
        SELECT COUNT(*) as count 
        FROM pet_listings 
        WHERE is_featured = true AND (featured_until IS NULL OR featured_until > NOW())
      `;
      const featuredResult = await db.query(featuredQuery);
      const featured_listings = parseInt(featuredResult.rows[0].count);

      // Get total health records
      const healthQuery = `
        SELECT COUNT(*) as count 
        FROM health_records 
        WHERE created_at >= $1 AND created_at <= $2
      `;
      const healthResult = await db.query(healthQuery, [startDate, endDate]);
      const total_health_records = parseInt(healthResult.rows[0].count);

      const data: PlatformUsageData = {
        total_users,
        users_by_role,
        active_listings,
        featured_listings,
        total_health_records,
      };

      return {
        report_type: 'platform_usage',
        start_date: startDate,
        end_date: endDate,
        data,
      };
    } catch (error: any) {
      Logger.error(`Failed to generate platform usage report: ${error}`);
      throw new DatabaseError('Failed to generate platform usage report');
    }
  }
}
