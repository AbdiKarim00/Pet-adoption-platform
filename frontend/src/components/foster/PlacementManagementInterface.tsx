'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import type { Placement, FosterProfile, PetListing } from '@/types';

interface PlacementManagementInterfaceProps {
  placement?: Placement;
  foster?: FosterProfile;
  listing?: PetListing;
  onSuccess?: (placement: Placement) => void;
  onCancel?: () => void;
}

interface FormData {
  listing_id: string;
  foster_id: string;
  start_date: string;
  expected_end_date: string;
  notes: string;
}

interface FormErrors {
  listing_id?: string;
  foster_id?: string;
  start_date?: string;
  expected_end_date?: string;
  submit?: string;
}

export const PlacementManagementInterface: React.FC<PlacementManagementInterfaceProps> = ({
  placement,
  foster,
  listing,
  onSuccess,
  onCancel,
}) => {
  const isEditing = !!placement;
  const [formData, setFormData] = useState<FormData>({
    listing_id: placement?.listing_id || listing?.id || '',
    foster_id: placement?.foster_id || foster?.id || '',
    start_date: placement?.start_date || new Date().toISOString().split('T')[0],
    expected_end_date: placement?.expected_end_date || '',
    notes: placement?.notes || '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.listing_id) {
      newErrors.listing_id = 'Pet listing is required';
    }

    if (!formData.foster_id) {
      newErrors.foster_id = 'Foster is required';
    }

    if (!formData.start_date) {
      newErrors.start_date = 'Start date is required';
    }

    if (formData.expected_end_date && formData.start_date) {
      const startDate = new Date(formData.start_date);
      const endDate = new Date(formData.expected_end_date);
      if (endDate <= startDate) {
        newErrors.expected_end_date = 'Expected end date must be after start date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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
      const endpoint = isEditing
        ? `/api/foster/placements/${placement.id}`
        : '/api/foster/placements';
      const method = isEditing ? 'put' : 'post';

      const response = await apiClient[method]<{ placement: Placement }>(
        endpoint,
        formData
      );

      if (onSuccess) {
        onSuccess(response.data.placement);
      }
    } catch (err: unknown) {
      logger.apiError(
        API_ENDPOINTS.FOSTER.PLACEMENTS.DETAIL(placement.id),
        err as Error,
        { placementId: placement.id }
      );
      let errorMessage = 'Failed to save placement. Please try again.';
      if (isAxiosError(err) && err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      }
      setErrors({ submit: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompletePlacement = async () => {
    if (!placement) return;

    setSubmitting(true);
    setErrors({});

    try {
      const response = await apiClient.patch<{ placement: Placement }>(
        API_ENDPOINTS.FOSTER.PLACEMENTS.COMPLETE(placement.id),
        {
          actual_end_date: new Date().toISOString().split('T')[0],
        }
      );

      if (onSuccess) {
        onSuccess(response.data.placement);
      }
    } catch (err: unknown) {
      logger.apiError(
        API_ENDPOINTS.FOSTER.PLACEMENTS.COMPLETE(placement.id),
        err as Error,
        { placementId: placement.id }
      );
      let errorMessage = 'Failed to complete placement. Please try again.';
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
      {/* Placement Information */}
      <div className="panel">
        <div className="panel-header">
          {isEditing ? 'Edit Placement' : 'Create New Placement'}
        </div>
        <div className="panel-body space-y-4">
          {/* Display foster and listing info if provided */}
          {(foster || listing) && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">
                Placement Details
              </h4>
              <div className="space-y-1 text-sm text-blue-800">
                {listing && (
                  <p>
                    <span className="font-medium">Pet:</span> {listing.name} ({listing.species})
                  </p>
                )}
                {foster && (
                  <p>
                    <span className="font-medium">Foster:</span> {foster.phone}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="start_date" className="form-label">
              Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              id="start_date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              className={`input ${errors.start_date ? 'input-error' : ''}`}
              disabled={isEditing}
            />
            {errors.start_date && <p className="form-error">{errors.start_date}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="expected_end_date" className="form-label">
              Expected End Date (Optional)
            </label>
            <input
              type="date"
              id="expected_end_date"
              name="expected_end_date"
              value={formData.expected_end_date}
              onChange={handleChange}
              className={`input ${errors.expected_end_date ? 'input-error' : ''}`}
            />
            {errors.expected_end_date && (
              <p className="form-error">{errors.expected_end_date}</p>
            )}
            <p className="form-help">
              Estimated date when the pet might be adopted or placement ends
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="notes" className="form-label">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={4}
              className="input"
              placeholder="Add any notes about this placement"
            />
          </div>

          {/* Placement Status */}
          {placement && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Placement Status
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`badge ${placement.status === 'active' ? 'badge-success' :
                    placement.status === 'completed' ? 'badge-primary' :
                      'badge-gray'
                    }`}>
                    {placement.status.charAt(0).toUpperCase() + placement.status.slice(1)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Start Date:</span>
                  <span className="text-gray-900">
                    {new Date(placement.start_date).toLocaleDateString()}
                  </span>
                </div>
                {placement.actual_end_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">End Date:</span>
                    <span className="text-gray-900">
                      {new Date(placement.actual_end_date).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submit Error */}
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

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        {placement && placement.status === 'active' && (
          <Button
            type="button"
            variant="success"
            onClick={handleCompletePlacement}
            loading={submitting}
            disabled={submitting}
          >
            Complete Placement
          </Button>
        )}
        {(!placement || placement.status === 'active') && (
          <Button
            type="submit"
            variant="primary"
            loading={submitting}
            disabled={submitting}
          >
            {isEditing ? 'Update Placement' : 'Create Placement'}
          </Button>
        )}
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
