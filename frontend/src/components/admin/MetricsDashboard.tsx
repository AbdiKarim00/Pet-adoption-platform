'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import { PlatformMetrics } from '@/types';

export const MetricsDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<PlatformMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMetrics().catch((error) => {
      logger.error('Failed to fetch metrics on mount', error);
    });
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<{ metrics: PlatformMetrics }>('/api/admin/metrics');
      setMetrics(response.data.metrics);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to load metrics' : 'Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border-2 border-gray-300 rounded p-6">
        <div className="text-center text-gray-600">Loading metrics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border-2 border-red-300 rounded p-6">
        <div className="text-red-600 mb-4">{error}</div>
        <button
          onClick={fetchMetrics}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!metrics) {
    return null;
  }

  const metricCards = [
    {
      label: 'Total Pets Listed',
      value: metrics.total_pets_listed,
      icon: '🐾',
      color: 'bg-blue-50 border-blue-300',
    },
    {
      label: 'Adoptions Completed',
      value: metrics.adoptions_completed,
      icon: '❤️',
      color: 'bg-green-50 border-green-300',
    },
    {
      label: 'Pending Verifications',
      value: metrics.pending_verifications,
      icon: '⏳',
      color: 'bg-yellow-50 border-yellow-300',
    },
    {
      label: 'Total Donations',
      value: `KES ${metrics.total_donations.toLocaleString()}`,
      icon: '💰',
      color: 'bg-purple-50 border-purple-300',
    },
    {
      label: 'Active Fosters',
      value: metrics.active_fosters,
      icon: '🏠',
      color: 'bg-orange-50 border-orange-300',
    },
    {
      label: 'Total Users',
      value: metrics.total_users,
      icon: '👥',
      color: 'bg-indigo-50 border-indigo-300',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Platform Metrics</h2>
        <button
          onClick={fetchMetrics}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 border-2 border-gray-400"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metricCards.map((card, index) => (
          <div
            key={index}
            className={`${card.color} border-2 rounded p-6 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">{card.label}</p>
                <p className="text-3xl font-bold text-gray-800">{card.value}</p>
              </div>
              <div className="text-4xl">{card.icon}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
