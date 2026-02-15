'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { RecordType } from '@/types';
import { ENV } from '@/lib/env';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { sanitizeFormData } from '@/lib/sanitize';
import { validateFiles, FILE_CONFIGS } from '@/lib/file-validator';
import { fileUploadRateLimiter } from '@/lib/rate-limiter';
import { HealthRecordFormSchema, validateFormData } from '@/lib/schemas/forms';

interface HealthRecordFormProps {
  listingId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

interface FormData {
  record_date: string;
  record_type: RecordType;
  description: string;
  veterinary_clinic: string;
  veterinarian_name: string;
}

interface FormErrors {
  record_date?: string;
  record_type?: string;
  description?: string;
  submit?: string;
}

export const HealthRecordForm: React.FC<HealthRecordFormProps> = ({
  listingId,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState<FormData>({
    record_date: new Date().toISOString().split('T')[0],
    record_type: 'vaccination',
    description: '',
    veterinary_clinic: '',
    veterinarian_name: '',
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateForm = (): boolean => {
    const validation = validateFormData(formData, HealthRecordFormSchema);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length === 0) return;

    // Check rate limit
    if (!fileUploadRateLimiter.isAllowed('health-record-upload')) {
      setErrors((prev) => ({
        ...prev,
        submit: fileUploadRateLimiter.getMessage('health-record-upload'),
      }));
      return;
    }

    // Validate files
    const validationResults = await validateFiles(files, FILE_CONFIGS.HEALTH_RECORD);
    
    const validFiles: File[] = [];
    const errorMessages: string[] = [];

    validationResults.forEach((result, index) => {
      if (result.valid) {
        validFiles.push(files[index]);
      } else {
        errorMessages.push(`${files[index].name}: ${result.errors.join(', ')}`);
      }

      // Log warnings
      if (result.warnings.length > 0) {
        logger.warn('File validation warnings', {
          filename: files[index].name,
          warnings: result.warnings,
        });
      }
    });

    if (errorMessages.length > 0) {
      setErrors((prev) => ({
        ...prev,
        submit: errorMessages.join('\n'),
      }));
    }

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      // Sanitize text fields before submission
      const sanitizedData = sanitizeFormData(formData, {
        textFields: ['description', 'veterinary_clinic', 'veterinarian_name'],
      });

      const formDataToSend = new FormData();
      formDataToSend.append('listing_id', listingId);
      formDataToSend.append('record_date', sanitizedData.record_date);
      formDataToSend.append('record_type', sanitizedData.record_type);
      formDataToSend.append('description', sanitizedData.description);

      if (sanitizedData.veterinary_clinic) {
        formDataToSend.append('veterinary_clinic', sanitizedData.veterinary_clinic);
      }
      if (sanitizedData.veterinarian_name) {
        formDataToSend.append('veterinarian_name', sanitizedData.veterinarian_name);
      }

      selectedFiles.forEach((file) => {
        formDataToSend.append('documents', file);
      });

      const response = await fetch(`${ENV.apiBaseUrl}${API_ENDPOINTS.HEALTH_RECORDS.LIST(listingId)}`, {
        method: 'POST',
        credentials: 'include',
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to create health record');
      }

      onSuccess();
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.HEALTH_RECORDS.LIST(listingId), err as Error, { listingId });
      let message = 'Failed to create health record. Please try again.';
      if (err instanceof Error) {
        message = err.message;
      }
      setErrors({
        submit: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="form-group">
        <label htmlFor="record_date" className="form-label">
          Record Date <span className="text-red-500">*</span>
        </label>
        <input
          type="date"
          id="record_date"
          name="record_date"
          value={formData.record_date}
          onChange={handleChange}
          max={new Date().toISOString().split('T')[0]}
          className={`input ${errors.record_date ? 'input-error' : ''}`}
        />
        {errors.record_date && (
          <p className="form-error">{errors.record_date}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="record_type" className="form-label">
          Record Type <span className="text-red-500">*</span>
        </label>
        <select
          id="record_type"
          name="record_type"
          value={formData.record_type}
          onChange={handleChange}
          className={`input ${errors.record_type ? 'input-error' : ''}`}
        >
          <option value="vaccination">Vaccination</option>
          <option value="treatment">Treatment</option>
          <option value="checkup">Checkup</option>
          <option value="surgery">Surgery</option>
        </select>
        {errors.record_type && (
          <p className="form-error">{errors.record_type}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className={`input ${errors.description ? 'input-error' : ''}`}
          placeholder="Describe the medical procedure, vaccination type, treatment details, or checkup findings..."
        />
        {errors.description && (
          <p className="form-error">{errors.description}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="veterinary_clinic" className="form-label">
          Veterinary Clinic <span className="text-gray-500">(Optional)</span>
        </label>
        <input
          type="text"
          id="veterinary_clinic"
          name="veterinary_clinic"
          value={formData.veterinary_clinic}
          onChange={handleChange}
          className="input"
          placeholder="Name and location of the veterinary clinic"
        />
      </div>

      <div className="form-group">
        <label htmlFor="veterinarian_name" className="form-label">
          Veterinarian Name <span className="text-gray-500">(Optional)</span>
        </label>
        <input
          type="text"
          id="veterinarian_name"
          name="veterinarian_name"
          value={formData.veterinarian_name}
          onChange={handleChange}
          className="input"
          placeholder="Name of the attending veterinarian"
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          Medical Documents <span className="text-gray-500">(Optional)</span>
        </label>

        {selectedFiles.length > 0 && (
          <div className="mb-4 space-y-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <svg
                    className="w-5 h-5 text-gray-400 flex-shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <span className="text-sm text-gray-700 truncate">{file.name}</span>
                  <span className="text-xs text-gray-500 flex-shrink-0">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveFile(index)}
                  className="ml-3 text-red-600 hover:text-red-700 flex-shrink-0"
                  aria-label="Remove file"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#0066CC] transition-colors">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose Documents
            </Button>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Upload vaccination certificates, medical reports, or test results
          </p>
          <p className="mt-1 text-xs text-gray-400">
            PDF, JPG, PNG up to 10MB per file
          </p>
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
          Add Health Record
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};
