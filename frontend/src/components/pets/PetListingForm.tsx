'use client';

import { useState, useEffect } from 'react';
import { PetListing, County, SubCounty } from '@/types';
import { PhotoUpload } from './PhotoUpload';
import { regionService } from '@/lib/regions';
import { logger } from '@/lib/logger';
import { PetListingFormSchema, validateFormData } from '@/lib/schemas/forms';

interface PetListingFormProps {
  initialData?: PetListing;
  onSubmit: (data: Partial<PetListing>, photos: File[]) => void;
  isSubmitting: boolean;
  submitLabel: string;
}

export const PetListingForm: React.FC<PetListingFormProps> = ({
  initialData,
  onSubmit,
  isSubmitting,
  submitLabel,
}) => {
  const [formData, setFormData] = useState<Partial<PetListing>>({
    name: initialData?.name || '',
    species: initialData?.species || 'dog',
    breed: initialData?.breed || '',
    age_years: initialData?.age_years || 0,
    age_months: initialData?.age_months || 0,
    size: initialData?.size || 'medium',
    gender: initialData?.gender || 'male',
    description: initialData?.description || '',
    location: initialData?.location || '',
    county_id: initialData?.county_id || undefined,
    sub_county_id: initialData?.sub_county_id || undefined,
  });

  const [counties, setCounties] = useState<County[]>([]);
  const [subCounties, setSubCounties] = useState<SubCounty[]>([]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchCounties = async () => {
      try {
        const data = await regionService.getCounties();
        setCounties(data);
      } catch (error) {
        logger.error('Failed to fetch counties', error as Error);
      }
    };
    fetchCounties();
  }, []);

  useEffect(() => {
    const fetchSubCounties = async () => {
      if (formData.county_id) {
        try {
          const data = await regionService.getSubCounties(formData.county_id);
          setSubCounties(data);
        } catch (error) {
          logger.error('Failed to fetch sub-counties', error as Error, { countyId: formData.county_id });
          setSubCounties([]);
        }
      } else {
        setSubCounties([]);
      }
    };
    fetchSubCounties();
  }, [formData.county_id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'age_years' || name === 'age_months' || name === 'county_id' || name === 'sub_county_id'
        ? (value ? parseInt(value) : undefined)
        : value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleCountyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value ? parseInt(e.target.value, 10) : undefined;
    setFormData((prev) => ({
      ...prev,
      county_id: val,
      sub_county_id: undefined
    }));
  };

  const validate = (): boolean => {
    const validation = validateFormData(formData, PetListingFormSchema);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return false;
    }

    // Check photos only for new listings (no initialData)
    if (!initialData && photos.length === 0) {
      setErrors((prev) => ({
        ...prev,
        photos: 'At least one photo is required',
      }));
      return false;
    }

    setErrors({});
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validate()) {
      onSubmit(formData, photos);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <div className="glass-card p-8 space-y-6">
        <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">Basic Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-semibold text-slate-700">
              Pet Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`input-premium ${errors.name ? 'border-red-500' : ''}`}
              placeholder="e.g., Max, Bella"
            />
            {errors.name && <p className="text-xs font-bold text-red-500 uppercase">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="species" className="text-sm font-semibold text-slate-700">
              Species <span className="text-red-500">*</span>
            </label>
            <select
              id="species"
              name="species"
              value={formData.species}
              onChange={handleChange}
              className="select-premium"
            >
              <option value="dog">Dog</option>
              <option value="cat">Cat</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="breed" className="text-sm font-semibold text-slate-700">
              Breed
            </label>
            <input
              type="text"
              id="breed"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              className="input-premium"
              placeholder="e.g., Labrador, Persian"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="gender" className="text-sm font-semibold text-slate-700">
              Gender
            </label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="select-premium"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="age_years" className="text-sm font-semibold text-slate-700">
              Age (Years)
            </label>
            <input
              type="number"
              id="age_years"
              name="age_years"
              value={formData.age_years}
              onChange={handleChange}
              className="input-premium"
              min="0"
              max="30"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="age_months" className="text-sm font-semibold text-slate-700">
              Age (Months)
            </label>
            <input
              type="number"
              id="age_months"
              name="age_months"
              value={formData.age_months}
              onChange={handleChange}
              className="input-premium"
              min="0"
              max="11"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="size" className="text-sm font-semibold text-slate-700">
              Size
            </label>
            <select
              id="size"
              name="size"
              value={formData.size}
              onChange={handleChange}
              className="select-premium"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>

          <div className="space-y-2">
          </div>
        </div>
      </div>

      {/* Regional Mapping */}
      <div className="glass-card p-8 space-y-6">
        <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">Regional Mapping</h3>
        <p className="text-sm text-slate-500">Helping adopters find pets in their local area.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="county_id" className="text-sm font-semibold text-slate-700">
              County <span className="text-red-500">*</span>
            </label>
            <select
              id="county_id"
              name="county_id"
              value={formData.county_id || ''}
              onChange={handleCountyChange}
              className={`select-premium ${errors.county_id ? 'border-red-500' : ''}`}
            >
              <option value="">Select County</option>
              {counties.map((county) => (
                <option key={county.id} value={county.id}>
                  {county.name}
                </option>
              ))}
            </select>
            {errors.county_id && <p className="text-xs font-bold text-red-500 uppercase">{errors.county_id}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="sub_county_id" className="text-sm font-semibold text-slate-700">
              Sub-County
            </label>
            <select
              id="sub_county_id"
              name="sub_county_id"
              value={formData.sub_county_id || ''}
              onChange={handleChange}
              disabled={!formData.county_id}
              className="select-premium"
            >
              <option value="">Select Sub-County (Optional)</option>
              {subCounties.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 space-y-2">
            <label htmlFor="location" className="text-sm font-semibold text-slate-700">
              Specific Location / Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className={`input-premium ${errors.location ? 'border-red-500' : ''}`}
              placeholder="e.g., Riverside Dr, Westlands"
            />
            {errors.location && <p className="text-xs font-bold text-red-500 uppercase">{errors.location}</p>}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="glass-card p-8 space-y-4">
        <label htmlFor="description" className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 block">
          Tell Their Story <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={`input-premium min-h-[200px] ${errors.description ? 'border-red-500' : ''}`}
          placeholder="Describe the pet's personality, behavior, background, and any special needs..."
        />
        {errors.description && <p className="text-xs font-bold text-red-500 uppercase">{errors.description}</p>}
      </div>

      {/* Photos */}
      <div className="glass-card p-8 space-y-6">
        <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">
          Visual Gallery <span className="text-red-500">*</span>
        </h3>
        <PhotoUpload
          existingPhotos={initialData?.photos || []}
          onPhotosChange={setPhotos}
          maxPhotos={10}
        />
        {errors.photos && <p className="text-xs font-bold text-red-500 uppercase mt-2">{errors.photos}</p>}
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-4 pb-12">
        <button
          type="button"
          onClick={() => window.history.back()}
          disabled={isSubmitting}
          className="btn-premium-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-premium-primary min-w-[200px]"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};
