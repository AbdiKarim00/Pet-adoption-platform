/**
 * Donation Status Enum
 */
export enum DonationStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export interface Donation {
  id: string;
  donor_id?: string;
  recipient_id: string;
  listing_id?: string;
  amount: number;
  platform_fee: number;
  net_amount: number;
  is_anonymous: boolean;
  payment_method?: string;
  transaction_id?: string;
  status: DonationStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateDonationDTO {
  donor_id?: string;
  recipient_id: string;
  listing_id?: string;
  amount: number;
  is_anonymous: boolean;
  payment_method?: string;
}

export interface ProcessDonationDTO {
  transaction_id: string;
  payment_method: string;
  status: DonationStatus;
}

export interface DonationWithDetails extends Donation {
  donor_name?: string;
  donor_email?: string;
  recipient_name: string;
  recipient_user_id: string;
  recipient_email: string;
  pet_name?: string;
}

export interface FeeBreakdown {
  amount: number;
  platform_fee: number;
  net_amount: number;
  fee_percentage: number;
}
