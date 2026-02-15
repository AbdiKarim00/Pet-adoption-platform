import { Request, Response } from 'express';
import { CreateDonationDTO, ProcessDonationDTO } from '../types/donation';
import { DonationService } from '../services/donation.service';
import { UserRole } from '../types/user';
import { SanitizationUtils } from '../utils/sanitization';
import Logger from '../utils/logger';
import { isAppError } from '../utils/errorHandler';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: UserRole;
    email: string;
  };
}

export class DonationController {
  /**
   * Calculate fee breakdown for a donation amount
   */
  static async calculateFees(req: Request, res: Response): Promise<void> {
    try {
      const { amount } = req.query;
      const donationAmount = parseFloat(amount as string);
      const feeBreakdown = DonationService.calculateFees(donationAmount);
      res.status(200).json({ feeBreakdown });
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }

  /**
   * Submit a new donation
   */
  static async submitDonation(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const { recipient_id, listing_id, amount, is_anonymous, payment_method } = req.body;
      const donorId = authReq.user?.userId;

      if (!is_anonymous && !donorId) {
        Logger.warn('Non-anonymous donation attempted without authentication', {
          requestId: req.requestId,
          ip: req.ip,
        });
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required for non-anonymous donations' } });
        return;
      }

      // Sanitize inputs
      const sanitizedRecipientId = SanitizationUtils.isValidUUID(recipient_id) ? recipient_id : null;
      const sanitizedListingId = listing_id && SanitizationUtils.isValidUUID(listing_id) ? listing_id : undefined;
      const sanitizedAmount = SanitizationUtils.sanitizeFloat(amount, 1, 1000000);
      const sanitizedIsAnonymous = SanitizationUtils.sanitizeBoolean(is_anonymous);
      const sanitizedPaymentMethod = SanitizationUtils.sanitizePlainText(payment_method);

      // Validate required fields
      if (!sanitizedRecipientId || !sanitizedAmount || !sanitizedPaymentMethod) {
        Logger.warn('Donation submission failed - missing required fields', {
          requestId: req.requestId,
          donorId,
          missingFields: {
            recipientId: !sanitizedRecipientId,
            amount: !sanitizedAmount,
            paymentMethod: !sanitizedPaymentMethod,
          },
        });
        res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Missing or invalid required fields' } });
        return;
      }

      const donationData: CreateDonationDTO = {
        donor_id: sanitizedIsAnonymous ? undefined : donorId,
        recipient_id: sanitizedRecipientId,
        listing_id: sanitizedListingId,
        amount: sanitizedAmount,
        is_anonymous: sanitizedIsAnonymous,
        payment_method: sanitizedPaymentMethod,
      };

      const donation = await DonationService.submitDonation(donationData);

      Logger.info('Donation submitted successfully', {
        requestId: req.requestId,
        donorId: sanitizedIsAnonymous ? 'anonymous' : donorId,
        donationId: donation.id,
        amount: sanitizedAmount,
        recipientId: sanitizedRecipientId,
      });

      res.status(201).json({
        message: 'Donation created successfully',
        ...donation
      });
    } catch (error) {
      Logger.error('Donation submission failed', {
        requestId: req.requestId,
        donorId: authReq.user?.userId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }

  /**
   * Process payment result
   */
  static async processPayment(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updatedDonation = await DonationService.processPayment(id, req.body as ProcessDonationDTO);
      res.status(200).json({ message: 'Payment processed successfully', donation: updatedDonation });
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }

  /**
   * Get donation by ID
   */
  static async getDonationById(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const { id } = req.params;
      const userId = authReq.user?.userId;
      const donation = await DonationService.getDonationWithPrivacy(id, userId);
      res.status(200).json({ donation });
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }

  /**
   * Get donation history for an organization
   */
  static async getDonationsByOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const donations = await DonationService.getOrganizationHistory(organizationId);
      res.status(200).json({ donations });
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }

  /**
   * Get donation history for current user
   */
  static async getMyDonations(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const donorId = authReq.user?.userId;
      if (!donorId) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
        return;
      }
      const donations = await DonationService.getUserHistory(donorId);
      res.status(200).json({ donations });
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }

  /**
   * Get donations for a specific pet listing
   */
  static async getDonationsByListing(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;
      const donations = await DonationService.getListingDonations(listingId);
      res.status(200).json({ donations });
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }

  /**
   * Get total donations received by an organization
   */
  static async getOrganizationTotal(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const result = await DonationService.getOrganizationTotal(organizationId);
      res.status(200).json(result);
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({ error: { code, message } });
    }
  }
}
