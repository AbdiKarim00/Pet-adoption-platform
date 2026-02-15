'use client';

import React from 'react';

interface VaccinationStatusIndicatorProps {
  isFullyVaccinated: boolean;
  vaccinationCount?: number;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
}

export const VaccinationStatusIndicator: React.FC<VaccinationStatusIndicatorProps> = ({
  isFullyVaccinated,
  vaccinationCount = 0,
  size = 'medium',
  showLabel = true,
}) => {
  const sizeClasses = {
    small: 'text-xs px-2 py-1',
    medium: 'text-sm px-3 py-1.5',
    large: 'text-base px-4 py-2',
  };

  const iconSizes = {
    small: 'w-3 h-3',
    medium: 'w-4 h-4',
    large: 'w-5 h-5',
  };

  if (isFullyVaccinated) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full bg-green-100 text-green-800 font-medium ${sizeClasses[size]}`}
      >
        <svg
          className={`${iconSizes[size]} flex-shrink-0`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        {showLabel && (
          <span>
            Fully Vaccinated
            {vaccinationCount > 0 && ` (${vaccinationCount})`}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-yellow-100 text-yellow-800 font-medium ${sizeClasses[size]}`}
    >
      <svg
        className={`${iconSizes[size]} flex-shrink-0`}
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
      {showLabel && (
        <span>
          Vaccination Incomplete
          {vaccinationCount > 0 && ` (${vaccinationCount})`}
        </span>
      )}
    </div>
  );
};
