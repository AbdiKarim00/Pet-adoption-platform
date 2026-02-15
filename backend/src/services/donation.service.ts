import { DonationModel } from '../models/donation.model';
import { CreateDonationDTO, ProcessDonationDTO, DonationStatus, DonationWithDetails, Donation } from '../types/donation';
import { ValidationError, NotFoundError } from '../utils/errors';
import { NotificationService } from './notification.service';

export class DonationService {
    /**
     * Calculate fee breakdown for a donation
     */
    static calculateFees(amount: number) {
        if (amount <= 0) throw new ValidationError('Amount must be positive');
        return DonationModel.calculateFees(amount);
    }

    /**
     * Submit a new donation
     * Creates record and returns simulation handle for non-MSME users
     */
    static async submitDonation(donationData: CreateDonationDTO): Promise<Donation & { next_step: string }> {
        if (donationData.amount < 1) {
            throw new ValidationError('Minimum donation amount is 1');
        }

        const donation = await DonationModel.create(donationData);

        // Since we are in a non-MSME registered environment, we simulate the payment initiation
        return {
            ...donation,
            next_step: 'PROCESS_PAYMENT_SIMULATION'
        };
    }

    /**
     * Process payment status update (Webhook handler logic)
     */
    static async processPayment(id: string, paymentData: ProcessDonationDTO): Promise<Donation> {
        const donation = await DonationModel.findById(id);
        if (!donation) {
            throw new NotFoundError('Donation');
        }

        const updatedDonation = await DonationModel.updatePaymentStatus(id, paymentData);

        if (paymentData.status === DonationStatus.COMPLETED) {
            const details = await DonationModel.findByIdWithDetails(id);
            if (details) {
                await this.triggerDonationNotifications(details);
            }
        }

        return updatedDonation;
    }

    /**
     * Get donation with privacy logic
     */
    static async getDonationWithPrivacy(id: string, viewerUserId?: string): Promise<DonationWithDetails> {
        const donation = await DonationModel.findByIdWithDetails(id);
        if (!donation) throw new NotFoundError('Donation');

        // Privacy: Hide personal info for anonymous donations unless viewer is the donor
        if (donation.is_anonymous && donation.donor_id !== viewerUserId) {
            return {
                ...donation,
                donor_name: undefined,
                donor_email: undefined
            };
        }

        return donation;
    }

    /**
     * Get organization's donation history with privacy
     */
    static async getOrganizationHistory(organizationId: string): Promise<DonationWithDetails[]> {
        const donations = await DonationModel.findByRecipientId(organizationId);
        return donations.map(d => this.sanitizeDonation(d));
    }

    /**
     * Get user's personal donation history
     */
    static async getUserHistory(userId: string): Promise<Donation[]> {
        return await DonationModel.findByDonorId(userId);
    }

    static async getListingDonations(listingId: string): Promise<DonationWithDetails[]> {
        const donations = await DonationModel.findByListingId(listingId);
        return donations.map(d => this.sanitizeDonation(d));
    }

    static async getOrganizationTotal(organizationId: string) {
        const total = await DonationModel.getTotalByRecipient(organizationId);
        return { organization_id: organizationId, total_received: total };
    }

    private static sanitizeDonation(donation: DonationWithDetails): DonationWithDetails {
        if (donation.is_anonymous) {
            return {
                ...donation,
                donor_name: undefined,
                donor_email: undefined
            };
        }
        return donation;
    }

    private static async triggerDonationNotifications(details: DonationWithDetails): Promise<void> {
        // Confirmation to donor
        if (!details.is_anonymous && details.donor_email) {
            await NotificationService.sendDonationConfirmation(details);
        }

        // Receipt to organization
        if (details.is_anonymous) {
            await NotificationService.sendAnonymousDonationReceipt(details);
        } else {
            await NotificationService.sendDonationReceipt(details);
        }
    }
}
