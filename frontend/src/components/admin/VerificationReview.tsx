'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import { OrganizationProfile } from '@/types';
import { useRouter } from 'next/navigation';

interface VerificationReviewProps {
  organizationId: string;
}

export const VerificationReview: React.FC<VerificationReviewProps> = ({ organizationId }) => {
  const router = useRouter();
  const [organization, setOrganization] = useState<OrganizationProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  const fetchOrganizationDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<{ organization: OrganizationProfile }>(
        `/api/admin/verifications/${organizationId}`
      );
      setOrganization(response.data.organization);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to load organization details' : 'Failed to load organization details');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    fetchOrganizationDetails();
  }, [fetchOrganizationDetails]);

  const handleApprove = async () => {
    if (!organization) return;

    try {
      setSubmitting(true);
      await apiClient.post(`/api/organizations/${organization.id}/verify`, {
        decision: 'approve',
      });
      alert('Organization verified successfully!');
      router.push('/admin');
    } catch (err: unknown) {
      alert(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to approve verification' : 'Failed to approve verification');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!organization || !rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      setSubmitting(true);
      await apiClient.post(`/api/organizations/${organization.id}/verify`, {
        decision: 'reject',
        reason: rejectionReason,
      });
      alert('Organization verification rejected');
      router.push('/admin');
    } catch (err: unknown) {
      alert(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to reject verification' : 'Failed to reject verification');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border-2 border-gray-300 rounded p-6">
        <div className="text-center text-gray-600">Loading organization details...</div>
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="bg-white border-2 border-red-300 rounded p-6">
        <div className="text-red-600 mb-4">{error || 'Organization not found'}</div>
        <button
          onClick={() => router.push('/admin')}
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-gray-300 rounded p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Verification Review</h2>

      <div className="space-y-6">
        {/* Organization Information */}
        <div className="border-2 border-gray-300 rounded p-4">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Organization Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Organization Name</label>
              <p className="text-gray-800 font-medium">{organization.organization_name}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Type</label>
              <p className="text-gray-800 font-medium">{organization.organization_type}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Registration Number</label>
              <p className="text-gray-800 font-medium">
                {organization.registration_number || 'Not provided'}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Phone</label>
              <p className="text-gray-800 font-medium">{organization.phone}</p>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-600">Physical Address</label>
              <p className="text-gray-800 font-medium">{organization.physical_address}</p>
            </div>

            {organization.description && (
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-600">Description</label>
                <p className="text-gray-800">{organization.description}</p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-600">Submitted Date</label>
              <p className="text-gray-800 font-medium">
                {new Date(organization.created_at).toLocaleDateString()}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600">Current Status</label>
              <p className="text-gray-800 font-medium">
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm border border-yellow-300">
                  {organization.verification_status}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {organization.verification_status === 'pending' && (
          <div className="border-2 border-gray-300 rounded p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Review Decision</h3>

            {!showRejectForm ? (
              <div className="flex gap-4">
                <button
                  onClick={handleApprove}
                  disabled={submitting}
                  className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 border-2 border-green-700 font-medium"
                >
                  {submitting ? 'Processing...' : 'Approve Verification'}
                </button>
                <button
                  onClick={() => setShowRejectForm(true)}
                  disabled={submitting}
                  className="px-6 py-3 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400 border-2 border-red-700 font-medium"
                >
                  Reject Verification
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rejection Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    placeholder="Provide a clear reason for rejection..."
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={handleReject}
                    disabled={submitting || !rejectionReason.trim()}
                    className="px-6 py-3 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400 border-2 border-red-700 font-medium"
                  >
                    {submitting ? 'Processing...' : 'Confirm Rejection'}
                  </button>
                  <button
                    onClick={() => {
                      setShowRejectForm(false);
                      setRejectionReason('');
                    }}
                    disabled={submitting}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 border-2 border-gray-400 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {organization.verification_status !== 'pending' && (
          <div className="border-2 border-gray-300 rounded p-4 bg-gray-50">
            <p className="text-gray-600">
              This organization has already been reviewed.
            </p>
            {organization.verification_reason && (
              <p className="text-gray-600 mt-2">
                <span className="font-medium">Reason:</span> {organization.verification_reason}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
