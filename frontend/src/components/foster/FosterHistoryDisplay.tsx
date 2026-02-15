'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import type { Placement, PetListing } from '@/types';

interface FosterHistoryDisplayProps {
  fosterId: string;
}

interface PlacementWithListing extends Placement {
  listing?: PetListing;
}

interface FosterStats {
  total_placements: number;
  active_placements: number;
  completed_placements: number;
  total_days: number;
}

export const FosterHistoryDisplay: React.FC<FosterHistoryDisplayProps> = ({
  fosterId,
}) => {
  const [placements, setPlacements] = useState<PlacementWithListing[]>([]);
  const [stats, setStats] = useState<FosterStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFosterHistory = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [placementsResponse, statsResponse] = await Promise.all([
        apiClient.get<{ placements: PlacementWithListing[] }>(
          API_ENDPOINTS.FOSTER.HISTORY(fosterId)
        ),
        apiClient.get<{ stats: FosterStats }>(
          API_ENDPOINTS.FOSTER.STATS(fosterId)
        ),
      ]);

      setPlacements(placementsResponse.data.placements);
      setStats(statsResponse.data.stats);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.FOSTER.HISTORY(fosterId), err as Error, { fosterId });
      let errorMessage = 'Failed to load foster history. Please try again.';
      if (isAxiosError(err) && err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [fosterId]);

  useEffect(() => {
    fetchFosterHistory();
  }, [fetchFosterHistory]);

  const getStatusBadge = (status: string) => {
    const badges = {
      active: 'badge-success',
      completed: 'badge-primary',
      cancelled: 'badge-gray',
    };
    return (
      <span className={`badge ${badges[status as keyof typeof badges] || 'badge-gray'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const calculateDuration = (startDate: string, endDate?: string) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  if (loading) {
    return (
      <div className="panel">
        <div className="panel-body">
          <div className="flex items-center justify-center py-8">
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

  if (error) {
    return (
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
    );
  }

  return (
    <div className="space-y-6">
      {/* Foster Statistics */}
      {stats && (
        <div className="panel">
          <div className="panel-header">Foster Statistics</div>
          <div className="panel-body">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-[#0066CC]">
                  {stats.total_placements}
                </div>
                <div className="text-sm text-gray-600 mt-1">Total Placements</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">
                  {stats.active_placements}
                </div>
                <div className="text-sm text-gray-600 mt-1">Active</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {stats.completed_placements}
                </div>
                <div className="text-sm text-gray-600 mt-1">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {stats.total_days}
                </div>
                <div className="text-sm text-gray-600 mt-1">Total Days</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Placement History */}
      <div className="panel">
        <div className="panel-header">
          Placement History ({placements.length} placement{placements.length !== 1 ? 's' : ''})
        </div>
        <div className="panel-body">
          {placements.length === 0 ? (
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p>No placement history yet</p>
              <p className="text-sm mt-1">Placements will appear here once created</p>
            </div>
          ) : (
            <div className="space-y-4">
              {placements.map((placement) => (
                <div
                  key={placement.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">
                        {placement.listing?.name || 'Pet'}
                      </h4>
                      {placement.listing && (
                        <p className="text-sm text-gray-600">
                          {placement.listing.species} • {placement.listing.breed || 'Mixed'}
                        </p>
                      )}
                    </div>
                    {getStatusBadge(placement.status)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Start Date:</span>
                      <span className="ml-2 text-gray-900">
                        {new Date(placement.start_date).toLocaleDateString()}
                      </span>
                    </div>
                    {placement.expected_end_date && (
                      <div>
                        <span className="text-gray-600">Expected End:</span>
                        <span className="ml-2 text-gray-900">
                          {new Date(placement.expected_end_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {placement.actual_end_date && (
                      <div>
                        <span className="text-gray-600">Actual End:</span>
                        <span className="ml-2 text-gray-900">
                          {new Date(placement.actual_end_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-gray-600">Duration:</span>
                      <span className="ml-2 text-gray-900">
                        {calculateDuration(placement.start_date, placement.actual_end_date)} days
                      </span>
                    </div>
                  </div>

                  {placement.notes && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Notes:</span> {placement.notes}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
