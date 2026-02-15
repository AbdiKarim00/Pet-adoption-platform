'use client';

import { useState, useEffect, useCallback } from 'react';
import { isAxiosError } from 'axios';
import { HealthRecordForm } from './HealthRecordForm';
import { HealthRecordTimeline } from './HealthRecordTimeline';
import { HealthSummaryCard } from './HealthSummaryCard';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ENV } from '@/lib/env';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import type { HealthRecord } from '@/types';

interface HealthRecordsManagerProps {
  listingId: string;
  canManage?: boolean;
}

interface HealthSummary {
  vaccination_status: {
    is_fully_vaccinated: boolean;
    vaccination_records: HealthRecord[];
  };
  recent_records: HealthRecord[];
  total_records: number;
}

export const HealthRecordsManager: React.FC<HealthRecordsManagerProps> = ({
  listingId,
  canManage = false,
}) => {
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [healthSummary, setHealthSummary] = useState<HealthSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHealthRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [recordsResponse, summaryResponse] = await Promise.all([
        fetch(`${ENV.apiBaseUrl}${API_ENDPOINTS.HEALTH_RECORDS.LIST(listingId)}`, {
          credentials: 'include',
        }),
        fetch(`${ENV.apiBaseUrl}${API_ENDPOINTS.HEALTH_RECORDS.SUMMARY(listingId)}`, {
          credentials: 'include',
        }),
      ]);

      if (!recordsResponse.ok || !summaryResponse.ok) {
        throw new Error('Failed to fetch health records');
      }

      const recordsData = await recordsResponse.json();
      const summaryData = await summaryResponse.json();

      setHealthRecords(recordsData.health_records || []);
      setHealthSummary(summaryData.health_summary || null);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.HEALTH_RECORDS.LIST(listingId), err as Error, { listingId });
      let message = 'Failed to load health records';
      if (err instanceof Error) {
        message = err.message;
      } else if (isAxiosError(err) && err.response?.data?.error?.message) {
        message = err.response.data.error.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    fetchHealthRecords();
  }, [fetchHealthRecords]);

  const handleAddSuccess = () => {
    setShowAddForm(false);
    fetchHealthRecords();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0066CC]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <svg
            className="w-6 h-6 text-red-600 flex-shrink-0"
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
          <div className="flex-1">
            <h3 className="text-sm font-medium text-red-800">Error Loading Health Records</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button
              onClick={fetchHealthRecords}
              className="mt-3 text-sm font-medium text-red-600 hover:text-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Health Records</h2>
        {canManage && (
          <Button variant="primary" onClick={() => setShowAddForm(true)}>
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Health Record
          </Button>
        )}
      </div>

      {/* Health Summary */}
      {healthSummary && (
        <HealthSummaryCard
          isFullyVaccinated={healthSummary.vaccination_status.is_fully_vaccinated}
          vaccinationCount={healthSummary.vaccination_status.vaccination_records.length}
          recentRecords={healthSummary.recent_records}
          totalRecords={healthSummary.total_records}
        />
      )}

      {/* Timeline */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical History Timeline</h3>
        <HealthRecordTimeline records={healthRecords} />
      </div>

      {/* Add Record Modal */}
      <Modal isOpen={showAddForm} onClose={() => setShowAddForm(false)}>
        <Modal.Header onClose={() => setShowAddForm(false)}>
          Add Health Record
        </Modal.Header>
        <Modal.Body>
          <HealthRecordForm
            listingId={listingId}
            onSuccess={handleAddSuccess}
            onCancel={() => setShowAddForm(false)}
          />
        </Modal.Body>
      </Modal>
    </div>
  );
};
