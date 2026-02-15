'use client';

import React from 'react';
import { VaccinationStatusIndicator } from './VaccinationStatusIndicator';
import { HealthRecord } from '@/types';

interface HealthSummaryCardProps {
  isFullyVaccinated: boolean;
  vaccinationCount: number;
  recentRecords: HealthRecord[];
  totalRecords: number;
  onViewAll?: () => void;
}

export const HealthSummaryCard: React.FC<HealthSummaryCardProps> = ({
  isFullyVaccinated,
  vaccinationCount,
  recentRecords,
  totalRecords,
  onViewAll,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatRecordType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Health Summary</h3>
          <VaccinationStatusIndicator
            isFullyVaccinated={isFullyVaccinated}
            vaccinationCount={vaccinationCount}
            size="medium"
          />
        </div>
        {onViewAll && totalRecords > 0 && (
          <button
            onClick={onViewAll}
            className="text-[#0066CC] hover:text-[#0052A3] text-sm font-medium"
          >
            View All ({totalRecords})
          </button>
        )}
      </div>

      {totalRecords === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <svg
            className="mx-auto h-10 w-10 text-gray-400 mb-2"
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
          <p className="text-sm text-gray-600">No health records available</p>
        </div>
      ) : (
        <div className="space-y-3 mt-4">
          <h4 className="text-sm font-medium text-gray-700">Recent Medical History</h4>
          {recentRecords.map((record) => (
            <div
              key={record.id}
              className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-[#0066CC]" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900">
                    {formatRecordType(record.record_type)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(record.record_date)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{record.description}</p>
                {record.veterinary_clinic && (
                  <p className="text-xs text-gray-500 mt-1">{record.veterinary_clinic}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isFullyVaccinated && totalRecords === 0 && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex gap-3">
            <svg
              className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-800">Vaccination Status Unknown</p>
              <p className="text-sm text-yellow-700 mt-1">
                No vaccination records have been added yet. Please ensure this pet receives proper
                vaccinations.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
