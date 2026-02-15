'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { FosterHistoryDisplay } from '@/components/foster';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import type { FosterProfile, Availability } from '@/types';

export default function FosterProfilePage() {
  const params = useParams();
  const router = useRouter();
  const fosterId = params.id as string;

  const [profile, setProfile] = useState<FosterProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get<{ profile: FosterProfile }>(
        API_ENDPOINTS.FOSTER.PROFILES
      );
      setProfile(response.data.profile);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.FOSTER.PROFILES, err as Error, { fosterId });
      setError(
        isAxiosError(err) && err.response?.data?.error?.message ?
          err.response.data.error.message :
          'Failed to load foster profile. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [fosterId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const getAvailabilityBadge = (availability: Availability) => {
    const badges = {
      available: 'badge-success',
      limited: 'badge-warning',
      unavailable: 'badge-gray',
    };
    const labels = {
      available: 'Available',
      limited: 'Limited Availability',
      unavailable: 'Currently Unavailable',
    };
    return (
      <span className={`badge ${badges[availability]}`}>
        {labels[availability]}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center py-12">
            <svg
              className="animate-spin h-8 w-8 text-[#0066CC]"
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
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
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
              <p className="text-sm text-red-800">{error || 'Profile not found'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Foster Profile
            </h1>
            <p className="text-gray-600">
              View foster caregiver information and placement history
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => router.back()}
          >
            Back
          </Button>
        </div>

        {/* Profile Information */}
        <div className="panel mb-6">
          <div className="panel-header flex items-center justify-between">
            <span>Profile Information</span>
            {getAvailabilityBadge(profile.availability)}
          </div>
          <div className="panel-body">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contact Information */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Contact Information
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Phone:</span>
                    <span className="ml-2 text-gray-900">{profile.phone}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Address:</span>
                    <span className="ml-2 text-gray-900">{profile.address}</span>
                  </div>
                </div>
              </div>

              {/* Housing Information */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Housing Information
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Housing Type:</span>
                    <span className="ml-2 text-gray-900 capitalize">
                      {profile.housing_type}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Has Yard:</span>
                    <span className="ml-2 text-gray-900">
                      {profile.has_yard ? 'Yes' : 'No'}
                    </span>
                  </div>
                  {profile.other_pets && (
                    <div>
                      <span className="text-gray-600">Other Pets:</span>
                      <span className="ml-2 text-gray-900">{profile.other_pets}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Foster Preferences */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Foster Preferences
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Preferred Species:</span>
                    <span className="ml-2 text-gray-900 capitalize">
                      {profile.preferred_species === 'both' ? 'Dogs & Cats' : profile.preferred_species}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Preferred Size:</span>
                    <span className="ml-2 text-gray-900 capitalize">
                      {profile.preferred_size}
                    </span>
                  </div>
                </div>
              </div>

              {/* Experience */}
              {profile.experience && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Experience
                  </h3>
                  <p className="text-sm text-gray-900">{profile.experience}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Foster History */}
        <FosterHistoryDisplay fosterId={fosterId} />
      </div>
    </div>
  );
}
