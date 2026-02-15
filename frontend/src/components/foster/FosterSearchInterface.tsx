'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS, buildUrl } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import type { FosterProfile, Availability, PreferredSpecies, PreferredSize } from '@/types';

interface FosterSearchInterfaceProps {
  onSelectFoster?: (foster: FosterProfile) => void;
}

interface SearchFilters {
  location?: string;
  availability?: Availability;
  preferred_species?: PreferredSpecies;
  preferred_size?: PreferredSize;
}

export const FosterSearchInterface: React.FC<FosterSearchInterfaceProps> = ({
  onSelectFoster,
}) => {
  const [filters, setFilters] = useState<SearchFilters>({});
  const [fosters, setFosters] = useState<FosterProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value || undefined,
    }));
  };

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      const url = buildUrl(API_ENDPOINTS.FOSTER.SEARCH, filters);
      const response = await apiClient.get<{ fosters: FosterProfile[] }>(url);

      setFosters(response.data.fosters);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.FOSTER.SEARCH, err as Error, { filters });
      let errorMessage = 'Failed to search fosters. Please try again.';
      if (isAxiosError(err) && err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setFilters({});
    setFosters([]);
    setSearched(false);
    setError(null);
  };

  const getAvailabilityBadge = (availability: Availability) => {
    const badges = {
      available: 'badge-success',
      limited: 'badge-warning',
      unavailable: 'badge-gray',
    };
    const labels = {
      available: 'Available',
      limited: 'Limited',
      unavailable: 'Unavailable',
    };
    return (
      <span className={`badge ${badges[availability]}`}>
        {labels[availability]}
      </span>
    );
  };

  const formatSpecies = (species: PreferredSpecies) => {
    const labels = {
      both: 'Dogs & Cats',
      dog: 'Dogs',
      cat: 'Cats',
    };
    return labels[species];
  };

  const formatSize = (size: PreferredSize) => {
    const labels = {
      any: 'Any Size',
      small: 'Small',
      medium: 'Medium',
      large: 'Large',
    };
    return labels[size];
  };

  return (
    <div className="space-y-6">
      {/* Search Filters */}
      <div className="panel">
        <div className="panel-header">Search Filters</div>
        <div className="panel-body">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="form-group">
              <label htmlFor="location" className="form-label">
                Location
              </label>
              <input
                type="text"
                id="location"
                name="location"
                value={filters.location || ''}
                onChange={handleFilterChange}
                className="input"
                placeholder="City or area"
              />
            </div>

            <div className="form-group">
              <label htmlFor="availability" className="form-label">
                Availability
              </label>
              <select
                id="availability"
                name="availability"
                value={filters.availability || ''}
                onChange={handleFilterChange}
                className="input"
              >
                <option value="">All</option>
                <option value="available">Available</option>
                <option value="limited">Limited</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="preferred_species" className="form-label">
                Preferred Species
              </label>
              <select
                id="preferred_species"
                name="preferred_species"
                value={filters.preferred_species || ''}
                onChange={handleFilterChange}
                className="input"
              >
                <option value="">All</option>
                <option value="both">Both Dogs & Cats</option>
                <option value="dog">Dogs</option>
                <option value="cat">Cats</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="preferred_size" className="form-label">
                Preferred Size
              </label>
              <select
                id="preferred_size"
                name="preferred_size"
                value={filters.preferred_size || ''}
                onChange={handleFilterChange}
                className="input"
              >
                <option value="">All</option>
                <option value="any">Any Size</option>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <Button
              type="button"
              variant="primary"
              onClick={handleSearch}
              loading={loading}
              disabled={loading}
            >
              Search Fosters
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleClearFilters}
              disabled={loading}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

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

      {/* Search Results */}
      {searched && !loading && (
        <div className="panel">
          <div className="panel-header">
            Search Results ({fosters.length} foster{fosters.length !== 1 ? 's' : ''} found)
          </div>
          <div className="panel-body">
            {fosters.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <svg
                  className="w-12 h-12 mx-auto mb-3 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <p>No fosters found matching your criteria</p>
                <p className="text-sm mt-1">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="space-y-4">
                {fosters.map((foster) => (
                  <div
                    key={foster.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-[#0066CC] transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Foster Profile
                          </h3>
                          {getAvailabilityBadge(foster.availability)}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Location:</span>
                            <span className="ml-2 text-gray-900">{foster.address}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Phone:</span>
                            <span className="ml-2 text-gray-900">{foster.phone}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Housing:</span>
                            <span className="ml-2 text-gray-900 capitalize">
                              {foster.housing_type}
                              {foster.has_yard && ' (with yard)'}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Preferred Species:</span>
                            <span className="ml-2 text-gray-900">
                              {formatSpecies(foster.preferred_species)}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Preferred Size:</span>
                            <span className="ml-2 text-gray-900">
                              {formatSize(foster.preferred_size)}
                            </span>
                          </div>
                          {foster.other_pets && (
                            <div className="md:col-span-2">
                              <span className="text-gray-600">Other Pets:</span>
                              <span className="ml-2 text-gray-900">{foster.other_pets}</span>
                            </div>
                          )}
                          {foster.experience && (
                            <div className="md:col-span-2">
                              <span className="text-gray-600">Experience:</span>
                              <span className="ml-2 text-gray-900">{foster.experience}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {onSelectFoster && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => onSelectFoster(foster)}
                          className="ml-4"
                        >
                          Select
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
