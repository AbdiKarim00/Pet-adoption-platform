'use client';

import { useState } from 'react';
import { Application } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import { Button } from '@/components/ui/Button';

interface ApplicationReviewFormProps {
  application: Application;
  onSuccess: () => void;
}

export const ApplicationReviewForm: React.FC<ApplicationReviewFormProps> = ({
  application,
  onSuccess,
}) => {
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!decision) {
      setError('Please select a decision');
      return;
    }

    if (decision === 'reject' && !reason.trim()) {
      setError('Please provide a reason for rejection');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await apiClient.patch(
        API_ENDPOINTS.APPLICATIONS.REVIEW(application.id),
        {
          decision,
          reason: decision === 'reject' ? reason : undefined,
        }
      );

      onSuccess();
    } catch (err: unknown) {
      logger.apiError(
        API_ENDPOINTS.APPLICATIONS.REVIEW(application.id),
        err as Error,
        { applicationId: application.id, decision }
      );
      let message = 'Failed to submit review. Please try again.';
      if (isAxiosError(err) && err.response?.data?.error?.message) {
        message = err.response.data.error.message;
      }
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Decision Selection */}
      <div>
        <p className="form-label mb-3">Decision <span className="text-red-500">*</span></p>
        <div className="space-y-3">
          <label className="flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              type="radio"
              name="decision"
              value="approve"
              checked={decision === 'approve'}
              onChange={() => {
                setDecision('approve');
                setReason('');
                setError(null);
              }}
              className="mt-1"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Approve Application</p>
              <p className="text-sm text-gray-600 mt-1">
                The applicant meets the requirements and is suitable to adopt this pet.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              type="radio"
              name="decision"
              value="reject"
              checked={decision === 'reject'}
              onChange={() => {
                setDecision('reject');
                setError(null);
              }}
              className="mt-1"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Reject Application</p>
              <p className="text-sm text-gray-600 mt-1">
                The applicant does not meet the requirements or is not suitable at this time.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Rejection Reason */}
      {decision === 'reject' && (
        <div className="form-group">
          <label htmlFor="reason" className="form-label">
            Reason for Rejection <span className="text-red-500">*</span>
          </label>
          <textarea
            id="reason"
            name="reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(null);
            }}
            rows={4}
            className="input"
            placeholder="Provide a clear and respectful explanation for the rejection. This will be shared with the applicant."
          />
          <p className="form-help">
            Be constructive and specific. This helps the applicant understand the decision and
            potentially improve future applications.
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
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
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Warning for Approval */}
      {decision === 'approve' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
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
            <p className="text-sm text-blue-800">
              Approving this application will notify the applicant and prevent other adopters from
              applying for this pet.
            </p>
          </div>
        </div>
      )}

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          variant={decision === 'approve' ? 'success' : decision === 'reject' ? 'danger' : 'primary'}
          loading={submitting}
          disabled={submitting || !decision}
        >
          {decision === 'approve' ? 'Approve Application' : decision === 'reject' ? 'Reject Application' : 'Submit Review'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => window.history.back()}
          disabled={submitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};
