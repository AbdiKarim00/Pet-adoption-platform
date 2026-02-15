import { Request, Response } from 'express';
import { AdminModel } from '../models/admin.model';
import { OrganizationModel } from '../models/organization.model';
import { VerificationStatus } from '../types/index';
import { ValidationError } from '../utils/errors';
import { isAppError } from '../utils/errorHandler';

export class AdminController {
  /**
   * Get platform metrics
   * GET /api/admin/metrics
   */
  static async getMetrics(_req: Request, res: Response): Promise<void> {
    try {
      const metrics = await AdminModel.getPlatformMetrics();

      res.status(200).json({
        message: 'Platform metrics retrieved successfully',
        metrics,
      });
    } catch (error: unknown) {
      console.error('Get metrics error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve platform metrics',
        },
      });
    }
  }

  /**
   * Get pending verifications
   * GET /api/admin/verifications/pending
   */
  static async getPendingVerifications(_req: Request, res: Response): Promise<void> {
    try {
      const pendingVerifications = await OrganizationModel.findByVerificationStatus(
        VerificationStatus.PENDING
      );

      res.status(200).json({
        message: 'Pending verifications retrieved successfully',
        verifications: pendingVerifications,
        count: pendingVerifications.length,
      });
    } catch (error: unknown) {
      console.error('Get pending verifications error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve pending verifications',
        },
      });
    }
  }

  /**
   * Get verification details
   * GET /api/admin/verifications/:id
   */
  static async getVerificationDetails(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const organization = await OrganizationModel.findById(id);

      if (!organization) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Organization profile not found',
          },
        });
        return;
      }

      res.status(200).json({
        message: 'Verification details retrieved successfully',
        organization,
      });
    } catch (error: unknown) {
      console.error('Get verification details error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve verification details',
        },
      });
    }
  }

  /**
   * Generate report
   * POST /api/admin/reports
   */
  static async generateReport(req: Request, res: Response): Promise<void> {
    try {
      const { report_type, start_date, end_date, group_by } = req.body;

      // Validate required fields
      if (!report_type || !start_date || !end_date) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'report_type, start_date, end_date',
              reason: 'All fields are required',
            },
          },
        });
        return;
      }

      // Validate report type
      const validReportTypes = ['adoption_trends', 'donation_patterns', 'platform_usage'];
      if (!validReportTypes.includes(report_type)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid report type',
            details: {
              field: 'report_type',
              reason: `Report type must be one of: ${validReportTypes.join(', ')}`,
            },
          },
        });
        return;
      }

      // Parse dates
      const startDate = new Date(start_date);
      const endDate = new Date(end_date);

      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid date format',
            details: {
              field: 'start_date, end_date',
              reason: 'Dates must be in valid ISO format',
            },
          },
        });
        return;
      }

      if (startDate > endDate) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid date range',
            details: {
              field: 'start_date, end_date',
              reason: 'Start date must be before end date',
            },
          },
        });
        return;
      }

      let report;

      switch (report_type) {
        case 'adoption_trends':
          report = await AdminModel.generateAdoptionTrendsReport(startDate, endDate, group_by || 'month');
          break;
        case 'donation_patterns':
          report = await AdminModel.generateDonationPatternsReport(startDate, endDate, group_by || 'month');
          break;
        case 'platform_usage':
          report = await AdminModel.generatePlatformUsageReport(startDate, endDate);
          break;
        default:
          throw new ValidationError('Invalid report type');
      }

      res.status(200).json({
        message: 'Report generated successfully',
        report,
      });
    } catch (error: any) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
          },
        });
        return;
      }

      console.error('Generate report error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to generate report',
        },
      });
    }
  }
}
