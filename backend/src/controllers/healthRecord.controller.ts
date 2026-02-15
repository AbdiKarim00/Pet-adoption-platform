import { Request, Response } from 'express';
import { HealthRecordModel } from '../models/healthRecord.model';
import { PetListingModel } from '../models/petListing.model';
import { OrganizationModel } from '../models/organization.model';
import { CreateHealthRecordDTO, HealthRecordType } from '../types/healthRecord';
import { ValidationError } from '../utils/errors';
import { ValidationUtils } from '../utils/validation';
import { SanitizationUtils } from '../utils/sanitization';
import Logger from '../utils/logger';

export class HealthRecordController {
  /**
   * Create health record for a pet listing
   * POST /api/health-records
   */
  static async createHealthRecord(req: Request, res: Response): Promise<void> {
    try {
      const { listing_id, record_date, record_type, description, veterinary_clinic, veterinarian_name } = req.body;
      const userId = req.user?.userId; // From auth middleware

      if (!userId) {
        Logger.warn('Health record creation attempted without authentication', {
          requestId: req.requestId,
          ip: req.ip,
        });
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      // Sanitize inputs
      const sanitizedListingId = SanitizationUtils.isValidUUID(listing_id) ? listing_id : null;
      const sanitizedRecordType = SanitizationUtils.sanitizeEnum(record_type, Object.values(HealthRecordType));
      const sanitizedDescription = SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(description), 2000);
      const sanitizedVeterinaryClinic = veterinary_clinic ? SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(veterinary_clinic), 200) : undefined;
      const sanitizedVeterinarianName = veterinarian_name ? SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(veterinarian_name), 200) : undefined;

      // Validate required fields
      if (!sanitizedListingId || !record_date || !sanitizedRecordType || !sanitizedDescription) {
        Logger.warn('Health record creation failed - missing required fields', {
          requestId: req.requestId,
          userId,
          missingFields: {
            listingId: !sanitizedListingId,
            recordDate: !record_date,
            recordType: !sanitizedRecordType,
            description: !sanitizedDescription,
          },
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'listing_id, record_date, record_type, description',
              reason: 'All fields are required',
            },
          },
        });
        return;
      }

      // Validate listing exists
      const listing = await PetListingModel.findById(sanitizedListingId);

      if (!listing) {
        Logger.warn('Health record creation failed - listing not found', {
          requestId: req.requestId,
          userId,
          listingId: sanitizedListingId,
        });
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Pet listing not found',
          },
        });
        return;
      }

      // Verify user owns the listing's organization
      const organization = await OrganizationModel.findByUserId(userId);

      if (!organization || organization.id !== listing.organization_id) {
        Logger.warn('Health record creation failed - unauthorized', {
          requestId: req.requestId,
          userId,
          listingId: sanitizedListingId,
          organizationId: organization?.id,
          listingOrganizationId: listing.organization_id,
        });
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Not authorized to add health records to this listing',
          },
        });
        return;
      }

      // Validate record_type
      const validRecordTypes = Object.values(HealthRecordType);
      if (!ValidationUtils.isOneOf(sanitizedRecordType, validRecordTypes)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid record type',
            details: {
              field: 'record_type',
              reason: `Record type must be one of: ${validRecordTypes.join(', ')}`,
            },
          },
        });
        return;
      }

      // Validate description is not empty
      if (!ValidationUtils.isNotEmpty(sanitizedDescription)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid description',
            details: {
              field: 'description',
              reason: 'Description cannot be empty',
            },
          },
        });
        return;
      }

      // Validate record_date
      const recordDate = new Date(record_date);
      if (isNaN(recordDate.getTime())) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid record date',
            details: {
              field: 'record_date',
              reason: 'Record date must be a valid date',
            },
          },
        });
        return;
      }

      // Get uploaded documents if any
      const files = req.files as Express.Multer.File[];

      // Create health record
      const recordData: CreateHealthRecordDTO = {
        listing_id: sanitizedListingId,
        record_date: recordDate,
        record_type: sanitizedRecordType,
        description: sanitizedDescription,
        veterinary_clinic: sanitizedVeterinaryClinic,
        veterinarian_name: sanitizedVeterinarianName,
        documents: files || [],
      };

      const healthRecord = await HealthRecordModel.create(recordData);

      // Get documents for response
      const documents = await HealthRecordModel.getDocuments(healthRecord.id);

      Logger.info('Health record created successfully', {
        requestId: req.requestId,
        userId,
        healthRecordId: healthRecord.id,
        listingId: sanitizedListingId,
        recordType: sanitizedRecordType,
      });

      res.status(201).json({
        message: 'Health record created successfully',
        health_record: healthRecord,
        documents,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        Logger.warn('Health record creation validation error', {
          requestId: req.requestId,
          userId: req.user?.userId,
          error: error.message,
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
          },
        });
        return;
      }

      Logger.error('Health record creation failed', {
        requestId: req.requestId,
        userId: req.user?.userId,
        error: (error as Error).message,
        stack: (error as Error).stack,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create health record',
        },
      });
    }
  }

  /**
   * Get health records for a listing in chronological order
   * GET /api/health-records/listing/:listingId
   */
  static async getHealthRecordsByListing(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;

      // Verify listing exists
      const listing = await PetListingModel.findById(listingId);

      if (!listing) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Pet listing not found',
          },
        });
        return;
      }

      const healthRecords = await HealthRecordModel.getByListing(listingId);

      res.status(200).json({
        health_records: healthRecords,
        count: healthRecords.length,
      });
    } catch (error) {
      Logger.error('Failed to get health records', {
        requestId: req.requestId,
        listingId: req.params.listingId,
        error: (error as Error).message,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get health records',
        },
      });
    }
  }

  /**
   * Get health record by ID with documents
   * GET /api/health-records/:id
   */
  static async getHealthRecord(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const healthRecord = await HealthRecordModel.getWithDocuments(id);

      if (!healthRecord) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Health record not found',
          },
        });
        return;
      }

      res.status(200).json({
        health_record: healthRecord,
      });
    } catch (error) {
      Logger.error('Failed to get health record', {
        requestId: req.requestId,
        healthRecordId: req.params.id,
        error: (error as Error).message,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get health record',
        },
      });
    }
  }

  /**
   * Get vaccination status for a listing
   * GET /api/health-records/listing/:listingId/vaccination-status
   */
  static async getVaccinationStatus(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;

      // Verify listing exists
      const listing = await PetListingModel.findById(listingId);

      if (!listing) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Pet listing not found',
          },
        });
        return;
      }

      const vaccinationStatus = await HealthRecordModel.calculateVaccinationStatus(listingId);

      res.status(200).json({
        vaccination_status: vaccinationStatus,
      });
    } catch (error) {
      Logger.error('Failed to get vaccination status', {
        requestId: req.requestId,
        listingId: req.params.listingId,
        error: (error as Error).message,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get vaccination status',
        },
      });
    }
  }

  /**
   * Get health summary for a listing
   * GET /api/health-records/listing/:listingId/summary
   */
  static async getHealthSummary(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;

      // Verify listing exists
      const listing = await PetListingModel.findById(listingId);

      if (!listing) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Pet listing not found',
          },
        });
        return;
      }

      const healthSummary = await HealthRecordModel.getHealthSummary(listingId);

      res.status(200).json({
        health_summary: healthSummary,
      });
    } catch (error) {
      Logger.error('Failed to get health summary', {
        requestId: req.requestId,
        listingId: req.params.listingId,
        error: (error as Error).message,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get health summary',
        },
      });
    }
  }
}
