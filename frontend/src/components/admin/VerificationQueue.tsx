'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import { OrganizationProfile } from '@/types';
import Link from 'next/link';

export const VerificationQueue: React.FC = () => {
  const [verifications, setVerifications] = useState<OrganizationProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingVerifications();
  }, []);

  const fetchPendingVerifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<{ verifications: OrganizationProfile[] }>(
        '/api/admin/verifications/pending'
      );
      setVerifications(response.data.verifications);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to load pending verifications' : 'Failed to load pending verifications');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border-2 border-gray-300 rounded p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Verification Queue</h2>
        <div className="text-center text-gray-600">Loading pending verifications...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border-2 border-red-300 rounded p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Verification Queue</h2>
        <div className="text-red-600 mb-4">{error}</div>
        <button
          onClick={fetchPendingVerifications}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-gray-300 rounded p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Verification Queue</h2>
        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium border border-yellow-300">
          {verifications.length} Pending
        </span>
      </div>

      {verifications.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p className="text-lg">No pending verifications</p>
          <p className="text-sm mt-2">All organizations have been reviewed</p>
        </div>
      ) : (
        <div className="space-y-3">
          {verifications.map((org) => (
            <div
              key={org.id}
              className="border-2 border-gray-300 rounded p-4 hover:border-blue-400 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-800">{org.organization_name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Type: <span className="font-medium">{org.organization_type}</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    Phone: <span className="font-medium">{org.phone}</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    Address: <span className="font-medium">{org.physical_address}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Submitted: {new Date(org.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Link
                  href={`/admin/verifications/${org.id}`}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 border-2 border-blue-700 ml-4"
                >
                  Review
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
