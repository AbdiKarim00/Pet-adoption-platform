'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { sanitizeFormData } from '@/lib/sanitize';
import { isAxiosError } from 'axios';
import { DonationFormSchema, validateFormData } from '@/lib/schemas/forms';

interface DonationFormProps {
  recipientId: string;
  recipientName: string;
  listingId?: string;
  listingName?: string;
  onSuccess: (donationId: string) => void;
  onCancel?: () => void;
}

interface FormData {
  amount: string;
  is_anonymous: boolean;
  payment_method: 'stripe' | 'mpesa';
}

interface FormErrors {
  amount?: string;
  payment_method?: string;
  submit?: string;
}

interface FeeBreakdown {
  amount: number;
  platform_fee: number;
  net_amount: number;
  fee_percentage: number;
}

export const DonationForm: React.FC<DonationFormProps> = ({
  recipientId,
  recipientName,
  listingId,
  listingName,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState<FormData>({
    amount: '',
    is_anonymous: false,
    payment_method: 'stripe',
  });
  const [feeBreakdown, setFeeBreakdown] = useState<FeeBreakdown | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [calculatingFees, setCalculatingFees] = useState(false);

  useEffect(() => {
    const amount = parseFloat(formData.amount);
    if (!isNaN(amount) && amount > 0) {
      calculateFees(amount);
    } else {
      setFeeBreakdown(null);
    }
  }, [formData.amount]);

  const calculateFees = async (amount: number) => {
    setCalculatingFees(true);
    try {
      const response = await apiClient.get<{ feeBreakdown: FeeBreakdown }>(
        API_ENDPOINTS.DONATIONS.CALCULATE_FEES + `?amount=${amount}`
      );
      setFeeBreakdown(response.data.feeBreakdown);
    } catch (err) {
      logger.apiError(API_ENDPOINTS.DONATIONS.CALCULATE_FEES, err as Error, { amount });
      setFeeBreakdown(null);
    } finally {
      setCalculatingFees(false);
    }
  };

  const validateForm = (): boolean => {
    const validation = validateFormData(formData, DonationFormSchema);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const donationData = {
        recipient_id: recipientId,
        listing_id: listingId,
        amount: parseFloat(formData.amount),
        is_anonymous: formData.is_anonymous,
        payment_method: formData.payment_method,
      };

      const response = await apiClient.post<{ donation: { id: string } }>(
        '/api/donations',
        donationData
      );

      onSuccess(response.data.donation.id);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.DONATIONS.CREATE, err as Error, {
        recipientId,
        amount: parseFloat(formData.amount),
      });
      let errorMessage = 'Failed to submit donation. Please try again.';
      if (isAxiosError(err) && err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      }
      setErrors({ submit: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">
          Donation Details
        </h3>
        <div className="space-y-1 text-sm text-blue-800">
          <p>
            <span className="font-medium">Recipient:</span> {recipientName}
          </p>
          {listingName && (
            <p>
              <span className="font-medium">For Pet:</span> {listingName}
            </p>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="amount" className="form-label">
          Donation Amount <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-2 text-gray-500">$</span>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            min="1"
            step="0.01"
            className={`input pl-8 ${errors.amount ? 'input-error' : ''}`}
            placeholder="0.00"
          />
        </div>
        {errors.amount && <p className="form-error">{errors.amount}</p>}
        <p className="mt-1 text-xs text-gray-500">
          Minimum donation: $1.00
        </p>
      </div>

      {feeBreakdown && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            Fee Breakdown
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Donation Amount:</span>
              <span className="font-medium text-gray-900">
                ${feeBreakdown.amount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">
                Platform Fee ({feeBreakdown.fee_percentage}%):
              </span>
              <span className="text-gray-900">
                -${feeBreakdown.platform_fee.toFixed(2)}
              </span>
            </div>
            <div className="border-t border-gray-300 pt-2 flex justify-between">
              <span className="font-semibold text-gray-700">
                Organization Receives:
              </span>
              <span className="font-semibold text-green-600">
                ${feeBreakdown.net_amount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="form-group">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            name="is_anonymous"
            checked={formData.is_anonymous}
            onChange={handleChange}
            className="mt-1 h-4 w-4 text-[#0066CC] border-gray-300 rounded focus:ring-[#0066CC]"
          />
          <div>
            <span className="text-sm font-medium text-gray-700">
              Make this donation anonymous
            </span>
            <p className="text-xs text-gray-500 mt-1">
              Your name will not be shared with the organization or displayed
              publicly
            </p>
          </div>
        </label>
      </div>

      <div className="form-group">
        <label htmlFor="payment_method" className="form-label">
          Payment Method <span className="text-red-500">*</span>
        </label>
        <select
          id="payment_method"
          name="payment_method"
          value={formData.payment_method}
          onChange={handleChange}
          className={`input ${errors.payment_method ? 'input-error' : ''}`}
        >
          <option value="stripe">Credit/Debit Card (Stripe)</option>
          <option value="mpesa">M-Pesa</option>
        </select>
        {errors.payment_method && (
          <p className="form-error">{errors.payment_method}</p>
        )}
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <svg
            className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div className="text-sm text-gray-600">
            {formData.payment_method === 'stripe' ? (
              <p>
                You will be redirected to Stripe&apos;s secure payment page to
                complete your donation.
              </p>
            ) : (
              <p>
                You will receive M-Pesa payment instructions to complete your
                donation.
              </p>
            )}
          </div>
        </div>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-red-800">{errors.submit}</p>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          variant="primary"
          loading={submitting}
          disabled={submitting || calculatingFees}
        >
          Proceed to Payment
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};
