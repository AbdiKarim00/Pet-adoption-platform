'use client';

import React from 'react';
import { HealthRecord } from '@/types';

interface HealthRecordTimelineProps {
  records: HealthRecord[];
  onViewDetails?: (recordId: string) => void;
}

const recordTypeColors: Record<string, { bg: string; text: string; icon: string }> = {
  vaccination: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    icon: '💉',
  },
  treatment: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    icon: '🏥',
  },
  checkup: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    icon: '🩺',
  },
  surgery: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    icon: '⚕️',
  },
};

export const HealthRecordTimeline: React.FC<HealthRecordTimelineProps> = ({
  records,
  onViewDetails,
}) => {
  if (records.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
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
        <h3 className="mt-2 text-sm font-medium text-gray-900">No health records</h3>
        <p className="mt-1 text-sm text-gray-500">
          No medical history has been recorded for this pet yet.
        </p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatRecordType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="space-y-4">
      {records.map((record, index) => {
        const colors = recordTypeColors[record.record_type] || recordTypeColors.checkup;
        const isLast = index === records.length - 1;

        return (
          <div key={record.id} className="relative">
            {/* Timeline line */}
            {!isLast && (
              <div
                className="absolute left-6 top-12 bottom-0 w-0.5 bg-gray-200"
                style={{ height: 'calc(100% + 1rem)' }}
              />
            )}

            {/* Record card */}
            <div className="flex gap-4">
              {/* Icon */}
              <div
                className={`flex-shrink-0 w-12 h-12 rounded-full ${colors.bg} flex items-center justify-center text-xl z-10`}
              >
                {colors.icon}
              </div>

              {/* Content */}
              <div className="flex-1 bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}
                      >
                        {formatRecordType(record.record_type)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDate(record.record_date)}
                      </span>
                    </div>

                    <p className="text-gray-900 mb-3">{record.description}</p>

                    {(record.veterinary_clinic || record.veterinarian_name) && (
                      <div className="text-sm text-gray-600 space-y-1">
                        {record.veterinary_clinic && (
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-gray-400"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                              />
                            </svg>
                            <span>{record.veterinary_clinic}</span>
                          </div>
                        )}
                        {record.veterinarian_name && (
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-gray-400"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                            <span>Dr. {record.veterinarian_name}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {record.documents && record.documents.length > 0 && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-[#0066CC]">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                          />
                        </svg>
                        <span>{record.documents.length} document(s) attached</span>
                      </div>
                    )}
                  </div>

                  {onViewDetails && (
                    <button
                      onClick={() => onViewDetails(record.id)}
                      className="text-[#0066CC] hover:text-[#0052A3] text-sm font-medium flex-shrink-0"
                    >
                      View Details
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
