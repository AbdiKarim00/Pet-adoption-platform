'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { PetListing, SubscriptionTier } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';

interface FeaturedListingManagerProps {
  listing: PetListing;
  subscriptionTier: SubscriptionTier;
  onUpdate: (updatedListing: PetListing) => void;
}

const FEATURED_LIMITS: Record<SubscriptionTier, number> = {
  free: 0,
  basic: 2,
  premium: 10,
};

export const FeaturedListingManager: React.FC<FeaturedListingManagerProps> = ({
  listing,
  subscriptionTier,
  onUpdate,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDurationModal, setShowDurationModal] = useState(false);
  const [duration, setDuration] = useState(7);

  const tierLimit = FEATURED_LIMITS[subscriptionTier];
  const canFeature = tierLimit > 0;

  const handleFeature = async () => {
    if (!canFeature) return;

    try {
      setIsSubmitting(true);
      setError(null);

      const response = await apiClient.post<{ listing: PetListing }>(
        API_ENDPOINTS.LISTINGS.FEATURE(listing.id),
        { duration_days: duration }
      );

      onUpdate(response.data.listing);
      setShowDurationModal(false);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.LISTINGS.FEATURE(listing.id), err as Error, {
        listingId: listing.id,
        duration,
      });

      if (isAxiosError(err) && err.response?.data?.error?.code === 'SUBSCRIPTION_LIMIT_EXCEEDED') {
        setError(err.response.data.error.details?.reason || 'Featured listing limit exceeded');
      } else {
        setError('Failed to feature listing. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnfeature = async () => {
    try {
      setIsSubmitting(true);
      setError(null);

      const response = await apiClient.delete<{ listing: PetListing }>(
        API_ENDPOINTS.LISTINGS.UNFEATURE(listing.id)
      );

      onUpdate(response.data.listing);
    } catch (err) {
      logger.apiError(API_ENDPOINTS.LISTINGS.UNFEATURE(listing.id), err as Error, { listingId: listing.id });
      setError('Failed to unfeature listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFeaturedUntilDisplay = () => {
    if (!listing.featured_until) return null;

    const date = new Date(listing.featured_until);
    const now = new Date();
    const daysRemaining = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    return (
      <div className="text-sm text-gray-600">
        Featured until {date.toLocaleDateString()}
        {daysRemaining > 0 && (
          <span className="ml-2 text-[#0066CC] font-medium">
            ({daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining)
          </span>
        )}
      </div>
    );
  };

  if (!canFeature) {
    return (
      <div className="card bg-gray-50">
        <div className="card-body">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h4 className="font-medium text-gray-900 mb-1">Featured Listings Not Available</h4>
              <p className="text-sm text-gray-600">
                Upgrade to Basic or Premium subscription to feature your pet listings and increase visibility.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-body">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-1">Featured Listing</h4>
            <p className="text-sm text-gray-600">
              Boost visibility by featuring this listing at the top of search results
            </p>
          </div>
          {listing.is_featured && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#0066CC] text-white">
              ⭐ Featured
            </span>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <div className="text-sm text-gray-600">
            <span className="font-medium">Your subscription tier:</span>{' '}
            <span className="capitalize">{subscriptionTier}</span>
            <span className="ml-2">
              (Up to {tierLimit} featured listing{tierLimit !== 1 ? 's' : ''})
            </span>
          </div>

          {listing.is_featured && getFeaturedUntilDisplay()}

          <div className="pt-3 border-t border-gray-200">
            {listing.is_featured ? (
              <Button
                variant="secondary"
                onClick={handleUnfeature}
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                Remove Featured Status
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => setShowDurationModal(true)}
                disabled={isSubmitting}
              >
                Feature This Listing
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Duration Selection Modal */}
      {showDurationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Feature Listing Duration
            </h3>

            <div className="mb-6">
              <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                How long would you like to feature this listing?
              </label>
              <select
                id="duration"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="input w-full"
              >
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
                <option value={30}>30 days</option>
                <option value={60}>60 days</option>
                <option value={90}>90 days</option>
              </select>
              <p className="mt-2 text-sm text-gray-500">
                Featured listings appear at the top of search results with a special badge.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="secondary"
                onClick={() => setShowDurationModal(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleFeature}
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                Feature Listing
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
