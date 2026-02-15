'use client';

import { useState } from 'react';
import { DonationForm } from './DonationForm';
import { DonationConfirmation } from './DonationConfirmation';
import { Donation } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  recipientName: string;
  listingId?: string;
  listingName?: string;
}

export const DonationModal: React.FC<DonationModalProps> = ({
  isOpen,
  onClose,
  recipientId,
  recipientName,
  listingId,
  listingName,
}) => {
  const [step, setStep] = useState<'form' | 'confirmation'>('form');
  const [donation, setDonation] = useState<Donation | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSuccess = async (donationId: string) => {
    setLoading(true);
    try {
      // Fetch the complete donation details
      const response = await apiClient.get<{ donation: Donation }>(
        API_ENDPOINTS.DONATIONS.DETAIL(donationId)
      );
      setDonation(response.data.donation);
      setStep('confirmation');
    } catch (err) {
      logger.apiError(API_ENDPOINTS.DONATIONS.DETAIL(donationId), err as Error, { donationId });
      // Still show confirmation with basic info
      setStep('confirmation');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('form');
    setDonation(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-bold text-gray-900">
              {step === 'form' ? 'Make a Donation' : 'Donation Confirmation'}
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close modal"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <svg
                    className="animate-spin h-12 w-12 text-[#0066CC] mx-auto mb-4"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <p className="text-gray-600">Processing donation...</p>
                </div>
              </div>
            ) : step === 'form' ? (
              <DonationForm
                recipientId={recipientId}
                recipientName={recipientName}
                listingId={listingId}
                listingName={listingName}
                onSuccess={handleSuccess}
                onCancel={handleClose}
              />
            ) : donation ? (
              <DonationConfirmation
                donation={donation}
                recipientName={recipientName}
                listingName={listingName}
                onClose={handleClose}
              />
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600">
                  Donation submitted successfully!
                </p>
                <button
                  onClick={handleClose}
                  className="mt-4 btn btn-primary"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
