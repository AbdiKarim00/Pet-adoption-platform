'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { sanitizeFormData } from '@/lib/sanitize';
import { isAxiosError } from 'axios';
import type { FosterProfile, HousingType, Availability, PreferredSpecies, PreferredSize } from '@/types';
import { FosterRegistrationFormSchema, validateFormData } from '@/lib/schemas/forms';

interface FosterRegistrationFormProps {
  onSuccess: (profile: FosterProfile) => void;
  onCancel?: () => void;
}

interface FormData {
  phone: string;
  address: string;
  housing_type: HousingType;
  has_yard: boolean;
  other_pets: string;
  availability: Availability;
  preferred_species: PreferredSpecies;
  preferred_size: PreferredSize;
  experience: string;
}

interface FormErrors {
  phone?: string;
  address?: string;
  housing_type?: string;
  availability?: string;
  preferred_species?: string;
  preferred_size?: string;
  submit?: string;
}

export const FosterRegistrationForm: React.FC<FosterRegistrationFormProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState<FormData>({
    phone: '',
    address: '',
    housing_type: 'house',
    has_yard: false,
    other_pets: '',
    availability: 'available',
    preferred_species: 'both',
    preferred_size: 'any',
    experience: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const validation = validateFormData(formData, FosterRegistrationFormSchema);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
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
      // Sanitize form data before submission
      const sanitizedData = sanitizeFormData(formData, {
        textFields: ['phone', 'address', 'other_pets', 'experience'],
      });

      const response = await apiClient.post<{ profile: FosterProfile }>(
        '/api/foster/profiles',
        sanitizedData
      );

      onSuccess(response.data.profile);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.FOSTER.CREATE_PROFILE, err as Error, {
        phone: formData.phone,
        address: formData.address,
      });
      let errorMessage = 'Failed to create foster profile. Please try again.';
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
      <div className="panel">
        <div className="panel-header">Contact Information</div>
        <div className="panel-body space-y-4">
          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`input ${errors.phone ? 'input-error' : ''}`}
              placeholder="+254 700 000 000"
            />
            {errors.phone && <p className="form-error">{errors.phone}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="address" className="form-label">
              Address <span className="text-red-500">*</span>
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={3}
              className={`input ${errors.address ? 'input-error' : ''}`}
              placeholder="Enter your full address"
            />
            {errors.address && <p className="form-error">{errors.address}</p>}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">Housing Information</div>
        <div className="panel-body space-y-4">
          <div className="form-group">
            <label htmlFor="housing_type" className="form-label">
              Housing Type <span className="text-red-500">*</span>
            </label>
            <select
              id="housing_type"
              name="housing_type"
              value={formData.housing_type}
              onChange={handleChange}
              className={`input ${errors.housing_type ? 'input-error' : ''}`}
            >
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="other">Other</option>
            </select>
            {errors.housing_type && <p className="form-error">{errors.housing_type}</p>}
          </div>

          <div className="form-group">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="has_yard"
                checked={formData.has_yard}
                onChange={handleChange}
                className="h-4 w-4 text-[#0066CC] border-gray-300 rounded focus:ring-[#0066CC]"
              />
              <span className="text-sm font-medium text-gray-700">
                I have a yard or outdoor space
              </span>
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="other_pets" className="form-label">
              Other Pets (Optional)
            </label>
            <textarea
              id="other_pets"
              name="other_pets"
              value={formData.other_pets}
              onChange={handleChange}
              rows={2}
              className="input"
              placeholder="Describe any other pets you have"
            />
            <p className="form-help">
              Let us know about any other pets in your household
            </p>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">Foster Preferences</div>
        <div className="panel-body space-y-4">
          <div className="form-group">
            <label htmlFor="availability" className="form-label">
              Current Availability <span className="text-red-500">*</span>
            </label>
            <select
              id="availability"
              name="availability"
              value={formData.availability}
              onChange={handleChange}
              className={`input ${errors.availability ? 'input-error' : ''}`}
            >
              <option value="available">Available</option>
              <option value="limited">Limited Availability</option>
              <option value="unavailable">Currently Unavailable</option>
            </select>
            {errors.availability && <p className="form-error">{errors.availability}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="preferred_species" className="form-label">
              Preferred Species <span className="text-red-500">*</span>
            </label>
            <select
              id="preferred_species"
              name="preferred_species"
              value={formData.preferred_species}
              onChange={handleChange}
              className={`input ${errors.preferred_species ? 'input-error' : ''}`}
            >
              <option value="both">Both Dogs and Cats</option>
              <option value="dog">Dogs Only</option>
              <option value="cat">Cats Only</option>
            </select>
            {errors.preferred_species && (
              <p className="form-error">{errors.preferred_species}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="preferred_size" className="form-label">
              Preferred Size <span className="text-red-500">*</span>
            </label>
            <select
              id="preferred_size"
              name="preferred_size"
              value={formData.preferred_size}
              onChange={handleChange}
              className={`input ${errors.preferred_size ? 'input-error' : ''}`}
            >
              <option value="any">Any Size</option>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
            {errors.preferred_size && (
              <p className="form-error">{errors.preferred_size}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="experience" className="form-label">
              Foster Experience (Optional)
            </label>
            <textarea
              id="experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              rows={4}
              className="input"
              placeholder="Describe your experience with fostering or caring for pets"
            />
            <p className="form-help">
              Share any relevant experience you have with pet care or fostering
            </p>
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
          disabled={submitting}
        >
          Register as Foster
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
