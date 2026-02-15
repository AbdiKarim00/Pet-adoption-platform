import { db } from '../database/connection';
import {
  Donation,
  CreateDonationDTO,
  ProcessDonationDTO,
  DonationWithDetails,
  DonationStatus,
  FeeBreakdown
} from '../types/donation';
import { DatabaseError, ValidationError } from '../utils/errors';

interface DonationRow {
  id: string;
  donor_id: string;
  recipient_id: string;
  listing_id: string | null;
  amount: string;
  platform_fee: string;
  net_amount: string;
  is_anonymous: boolean;
  payment_method: string | null;
  transaction_id: string | null;
  status: string;
  created_at: Date;
  updated_at: Date;
}

interface DonationWithDetailsRow extends DonationRow {
  donor_name: string | null;
  donor_email: string | null;
  recipient_name: string;
  recipient_user_id: string;
  recipient_email: string;
  pet_name: string | null;
}

// Platform fee percentage (e.g., 5%)
const PLATFORM_FEE_PERCENTAGE = 0.05;

export class DonationModel {
  /**
   * Calculate fee breakdown for a donation amount
   */
  static calculateFees(amount: number): FeeBreakdown {
    const platform_fee = Math.round(amount * PLATFORM_FEE_PERCENTAGE * 100) / 100;
    const net_amount = Math.round((amount - platform_fee) * 100) / 100;

    return {
      amount,
      platform_fee,
      net_amount,
      fee_percentage: PLATFORM_FEE_PERCENTAGE,
    };
  }

  /**
   * Create a new donation record
   */
  static async create(donationData: CreateDonationDTO): Promise<Donation> {
    try {
      // Calculate fees
      const fees = this.calculateFees(donationData.amount);

      const query = `
        INSERT INTO donations (
          donor_id, 
          recipient_id, 
          listing_id, 
          amount, 
          platform_fee, 
          net_amount, 
          is_anonymous,
          payment_method,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING 
          id, donor_id, recipient_id, listing_id, amount, platform_fee, 
          net_amount, is_anonymous, payment_method, transaction_id, status, 
          created_at, updated_at
      `;

      const result = await db.query(query, [
        donationData.is_anonymous ? null : donationData.donor_id,
        donationData.recipient_id,
        donationData.listing_id || null,
        fees.amount,
        fees.platform_fee,
        fees.net_amount,
        donationData.is_anonymous,
        donationData.payment_method || null,
        DonationStatus.PENDING,
      ]);

      return this.mapToDonation(result.rows[0]);
    } catch (error) {
      if ((error as any).code === '23503') {
        // Foreign key constraint violation
        throw new ValidationError('Invalid donor, recipient, or listing ID');
      }
      if ((error as any).code === '23514') {
        // Check constraint violation
        throw new ValidationError('Invalid donation amount');
      }
      console.error('Failed to create donation:', error);
      throw new DatabaseError('Failed to create donation');
    }
  }

  /**
   * Update donation with payment processing results
   */
  static async updatePaymentStatus(
    donationId: string,
    paymentData: ProcessDonationDTO
  ): Promise<Donation> {
    try {
      const query = `
        UPDATE donations
        SET 
          transaction_id = $1,
          payment_method = $2,
          status = $3,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING 
          id, donor_id, recipient_id, listing_id, amount, platform_fee, 
          net_amount, is_anonymous, payment_method, transaction_id, status, 
          created_at, updated_at
      `;

      const result = await db.query(query, [
        paymentData.transaction_id,
        paymentData.payment_method,
        paymentData.status,
        donationId,
      ]);

      if (result.rows.length === 0) {
        throw new ValidationError('Donation not found');
      }

      return this.mapToDonation(result.rows[0]);
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      if ((error as any).code === '23505') {
        // Unique constraint violation - duplicate transaction_id
        throw new ValidationError('Transaction ID already exists');
      }
      console.error('Failed to update donation payment status:', error);
      throw new DatabaseError('Failed to update donation');
    }
  }

  /**
   * Find donation by ID
   */
  static async findById(id: string): Promise<Donation | null> {
    try {
      const query = `
        SELECT 
          id, donor_id, recipient_id, listing_id, amount, platform_fee, 
          net_amount, is_anonymous, payment_method, transaction_id, status, 
          created_at, updated_at
        FROM donations
        WHERE id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToDonation(result.rows[0]);
    } catch (error) {
      console.error('Failed to find donation by ID:', error);
      throw new DatabaseError('Failed to find donation');
    }
  }

  /**
   * Find donation by ID with detailed information
   */
  static async findByIdWithDetails(id: string): Promise<DonationWithDetails | null> {
    try {
      const query = `
        SELECT 
          d.id, d.donor_id, d.recipient_id, d.listing_id, d.amount, d.platform_fee, 
          d.net_amount, d.is_anonymous, d.payment_method, d.transaction_id, d.status, 
          d.created_at, d.updated_at,
          u.name as donor_name,
          u.email as donor_email,
          op.organization_name as recipient_name,
          op.user_id as recipient_user_id,
          u_org.email as recipient_email,
          pl.name as pet_name
        FROM donations d
        LEFT JOIN users u ON d.donor_id = u.id AND d.is_anonymous = false
        JOIN organization_profiles op ON d.recipient_id = op.id
        JOIN users u_org ON op.user_id = u_org.id
        LEFT JOIN pet_listings pl ON d.listing_id = pl.id
        WHERE d.id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToDonationWithDetails(result.rows[0]);
    } catch (error) {
      console.error('Failed to find donation with details:', error);
      throw new DatabaseError('Failed to find donation');
    }
  }

  /**
   * Get donation history for an organization
   */
  static async findByRecipientId(recipientId: string): Promise<DonationWithDetails[]> {
    try {
      const query = `
        SELECT 
          d.id, d.donor_id, d.recipient_id, d.listing_id, d.amount, d.platform_fee, 
          d.net_amount, d.is_anonymous, d.payment_method, d.transaction_id, d.status, 
          d.created_at, d.updated_at,
          u.name as donor_name,
          u.email as donor_email,
          op.organization_name as recipient_name,
          pl.name as pet_name
        FROM donations d
        LEFT JOIN users u ON d.donor_id = u.id AND d.is_anonymous = false
        JOIN organization_profiles op ON d.recipient_id = op.id
        LEFT JOIN pet_listings pl ON d.listing_id = pl.id
        WHERE d.recipient_id = $1
        ORDER BY d.created_at DESC
      `;

      const result = await db.query(query, [recipientId]);

      return result.rows.map((row: DonationWithDetailsRow) => this.mapToDonationWithDetails(row));
    } catch (error) {
      console.error('Failed to find donations by recipient ID:', error);
      throw new DatabaseError('Failed to find donations');
    }
  }

  /**
   * Get donation history for a donor
   */
  static async findByDonorId(donorId: string): Promise<DonationWithDetails[]> {
    try {
      const query = `
        SELECT 
          d.id, d.donor_id, d.recipient_id, d.listing_id, d.amount, d.platform_fee, 
          d.net_amount, d.is_anonymous, d.payment_method, d.transaction_id, d.status, 
          d.created_at, d.updated_at,
          u.name as donor_name,
          u.email as donor_email,
          op.organization_name as recipient_name,
          pl.name as pet_name
        FROM donations d
        LEFT JOIN users u ON d.donor_id = u.id
        JOIN organization_profiles op ON d.recipient_id = op.id
        LEFT JOIN pet_listings pl ON d.listing_id = pl.id
        WHERE d.donor_id = $1
        ORDER BY d.created_at DESC
      `;

      const result = await db.query(query, [donorId]);

      return result.rows.map((row: DonationWithDetailsRow) => this.mapToDonationWithDetails(row));
    } catch (error) {
      console.error('Failed to find donations by donor ID:', error);
      throw new DatabaseError('Failed to find donations');
    }
  }

  /**
   * Get donation history for a specific pet listing
   */
  static async findByListingId(listingId: string): Promise<DonationWithDetails[]> {
    try {
      const query = `
        SELECT 
          d.id, d.donor_id, d.recipient_id, d.listing_id, d.amount, d.platform_fee, 
          d.net_amount, d.is_anonymous, d.payment_method, d.transaction_id, d.status, 
          d.created_at, d.updated_at,
          u.name as donor_name,
          u.email as donor_email,
          op.organization_name as recipient_name,
          pl.name as pet_name
        FROM donations d
        LEFT JOIN users u ON d.donor_id = u.id AND d.is_anonymous = false
        JOIN organization_profiles op ON d.recipient_id = op.id
        LEFT JOIN pet_listings pl ON d.listing_id = pl.id
        WHERE d.listing_id = $1
        ORDER BY d.created_at DESC
      `;

      const result = await db.query(query, [listingId]);

      return result.rows.map((row: DonationWithDetailsRow) => this.mapToDonationWithDetails(row));
    } catch (error) {
      console.error('Failed to find donations by listing ID:', error);
      throw new DatabaseError('Failed to find donations');
    }
  }

  /**
   * Get total donations received by an organization
   */
  static async getTotalByRecipient(recipientId: string): Promise<number> {
    try {
      const query = `
        SELECT COALESCE(SUM(net_amount), 0) as total
        FROM donations
        WHERE recipient_id = $1 AND status = 'completed'
      `;

      const result = await db.query(query, [recipientId]);

      return parseFloat(result.rows[0].total);
    } catch (error) {
      console.error('Failed to calculate total donations:', error);
      throw new DatabaseError('Failed to calculate donations');
    }
  }

  /**
   * Map database row to Donation interface
   */
  private static mapToDonation(row: DonationRow): Donation {
    return {
      id: row.id,
      donor_id: row.donor_id,
      recipient_id: row.recipient_id,
      listing_id: row.listing_id || undefined,
      amount: parseFloat(row.amount),
      platform_fee: parseFloat(row.platform_fee),
      net_amount: parseFloat(row.net_amount),
      is_anonymous: row.is_anonymous,
      payment_method: row.payment_method || undefined,
      transaction_id: row.transaction_id || undefined,
      status: row.status as DonationStatus,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Map database row to DonationWithDetails interface
   */
  private static mapToDonationWithDetails(row: DonationWithDetailsRow): DonationWithDetails {
    return {
      id: row.id,
      donor_id: row.donor_id,
      recipient_id: row.recipient_id,
      listing_id: row.listing_id || undefined,
      amount: parseFloat(row.amount),
      platform_fee: parseFloat(row.platform_fee),
      net_amount: parseFloat(row.net_amount),
      is_anonymous: row.is_anonymous,
      payment_method: row.payment_method || undefined,
      transaction_id: row.transaction_id || undefined,
      status: row.status as DonationStatus,
      created_at: row.created_at,
      updated_at: row.updated_at,
      donor_name: row.donor_name || undefined,
      donor_email: row.donor_email || undefined,
      recipient_name: row.recipient_name,
      recipient_user_id: row.recipient_user_id,
      recipient_email: row.recipient_email,
      pet_name: row.pet_name || undefined,
    };
  }
}
