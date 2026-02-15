'use client';

import { useState } from 'react';
import { PetListing } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { sanitizeFormData } from '@/lib/sanitize';
import { isAxiosError } from 'axios';
import { Button } from '@/components/ui/Button';
import { ApplicationFormSchema, validateFormData } from '@/lib/schemas/forms';

interface ApplicationFormProps {
  pet: PetListing;
  onSuccess: (applicationId: string) => void;
}

interface FormData {
  contact_phone: string;
  housing_situation: string;
  pet_experience: string;
  references: string;
}

interface FormErrors {
  contact_phone?: string;
  housing_situation?: string;
  pet_experience?: string;
  references?: string;
  submit?: string;
}

export const ApplicationForm: React.FC<ApplicationFormProps> = ({ pet, onSuccess }) => {
  const [formData, setFormData] = useState<FormData>({
    contact_phone: '',
    housing_situation: '',
    pet_experience: '',
    references: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const validation = validateFormData(formData, ApplicationFormSchema);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
      const sanitizedData = sanitizeFormData(
        formData as unknown as Record<string, unknown>,
        {
          textFields: ['contact_phone', 'housing_situation', 'pet_experience', 'references'],
        }
      );

      const response = await apiClient.post<{ id: string }>(
        API_ENDPOINTS.APPLICATIONS.CREATE,
        {
          listing_id: pet.id,
          ...sanitizedData,
        }
      );

      onSuccess(response.data.id);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.APPLICATIONS.CREATE, err as Error, {
        listingId: pet.id,
      });

      if (isAxiosError(err) && err.response?.data?.error) {
        setErrors({
          submit: err.response.data.error.message || 'Failed to submit application',
        });
      } else {
        setErrors({
          submit: 'Failed to submit application. Please try again.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="form-group">
        <label htmlFor="contact_phone" className="form-label">
          Contact Phone Number <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          id="contact_phone"
          name="contact_phone"
          value={formData.contact_phone}
          onChange={handleChange}
          className={`input ${errors.contact_phone ? 'input-error' : ''}`}
          placeholder="+254 712 345 678"
        />
        {errors.contact_phone && (
          <p className="form-error">{errors.contact_phone}</p>
        )}
        <p className="form-help">
          The shelter will use this number to contact you about your application.
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="housing_situation" className="form-label">
          Housing Situation <span className="text-red-500">*</span>
        </label>
        <textarea
          id="housing_situation"
          name="housing_situation"
          value={formData.housing_situation}
          onChange={handleChange}
          rows={4}
          className={`input ${errors.housing_situation ? 'input-error' : ''}`}
          placeholder="Describe your living situation: Do you own or rent? Do you have a yard? Are pets allowed? How much space do you have?"
        />
        {errors.housing_situation && (
          <p className="form-error">{errors.housing_situation}</p>
        )}
        <p className="form-help">
          Please provide details about your home environment and whether it&apos;s suitable for a pet.
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="pet_experience" className="form-label">
          Pet Experience <span className="text-red-500">*</span>
        </label>
        <textarea
          id="pet_experience"
          name="pet_experience"
          value={formData.pet_experience}
          onChange={handleChange}
          rows={4}
          className={`input ${errors.pet_experience ? 'input-error' : ''}`}
          placeholder="Describe your experience with pets: Have you owned pets before? What types? How long? What happened to previous pets?"
        />
        {errors.pet_experience && (
          <p className="form-error">{errors.pet_experience}</p>
        )}
        <p className="form-help">
          Share your history with pets to help the shelter understand your experience level.
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="references" className="form-label">
          References <span className="text-gray-500">(Optional)</span>
        </label>
        <textarea
          id="references"
          name="references"
          value={formData.references}
          onChange={handleChange}
          rows={3}
          className="input"
          placeholder="Provide contact information for references (e.g., veterinarian, previous landlord, or personal references)"
        />
        <p className="form-help">
          References can strengthen your application but are not required.
        </p>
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
          Submit Application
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
