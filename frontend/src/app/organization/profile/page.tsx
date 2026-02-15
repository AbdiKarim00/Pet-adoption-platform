'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { OrganizationProfile } from '@/types';

export default function OrganizationProfilePage() {
  const router = useRouter();
  const { status } = useSession();
  const [profile, setProfile] = useState<OrganizationProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    if (status === 'authenticated') {
      fetchProfile();
    }
  }, [status, router]);

  const fetchProfile = async () => {
    try {
      const response = await apiClient.get<OrganizationProfile>(API_ENDPOINTS.ORGANIZATIONS.MY_ORGANIZATION);
      setProfile(response.data);
    } catch (error: unknown) {
      logger.apiError(API_ENDPOINTS.ORGANIZATIONS.MY_ORGANIZATION, error as Error);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((error as any).response?.status === 404) {
        // No profile exists yet
        setProfile(null);
      } else {
        setError('Failed to load organization profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const getVerificationStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <VerifiedBadge size="sm" />
            Verified
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Pending Review
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  const getOrganizationTypeLabel = (type: string) => {
    switch (type) {
      case 'shelter':
        return 'Animal Shelter';
      case 'ngo':
        return 'NGO / Non-Profit Organization';
      case 'independent_rescuer':
        return 'Independent Rescuer';
      default:
        return type;
    }
  };

  const getSubscriptionTierLabel = (tier: string) => {
    switch (tier) {
      case 'free':
        return 'Free';
      case 'basic':
        return 'Basic';
      case 'premium':
        return 'Premium';
      default:
        return tier;
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0066CC] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <Card.Body>
            <div className="text-center">
              <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Profile</h2>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={() => fetchProfile()}>Try Again</Button>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <Card className="max-w-md">
          <Card.Body>
            <div className="text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No Organization Profile</h2>
              <p className="text-gray-600 mb-6">
                You haven&apos;t created an organization profile yet. Create one to start listing pets for adoption.
              </p>
              <Button onClick={() => router.push('/organization/create')}>
                Create Organization Profile
              </Button>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Button variant="secondary" onClick={() => router.push('/dashboard')}>
            ← Back to Dashboard
          </Button>
        </div>

        <Card>
          <Card.Body>
            <div className="space-y-6">
              {/* Header with verification status */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {profile.organization_name}
                  </h1>
                  {profile.verification_status === 'verified' && (
                    <VerifiedBadge size="lg" />
                  )}
                </div>
                {getVerificationStatusBadge(profile.verification_status)}
              </div>

              {/* Verification status message */}
              {profile.verification_status === 'pending' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                  <div className="flex gap-3">
                    <svg className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-sm text-yellow-800">
                      <p className="font-medium mb-1">Verification Pending</p>
                      <p>
                        Your organization profile is currently under review. Our administrators will verify your documents and contact information.
                        You&apos;ll receive a notification once the review is complete.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {profile.verification_status === 'rejected' && profile.verification_reason && (
                <div className="bg-red-50 border border-red-200 rounded p-4">
                  <div className="flex gap-3">
                    <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-sm text-red-800">
                      <p className="font-medium mb-1">Verification Rejected</p>
                      <p className="mb-2">Reason: {profile.verification_reason}</p>
                      <p>Please update your profile and resubmit for verification.</p>
                    </div>
                  </div>
                </div>
              )}

              {profile.verification_status === 'verified' && (
                <div className="bg-green-50 border border-green-200 rounded p-4">
                  <div className="flex gap-3">
                    <VerifiedBadge size="md" />
                    <div className="text-sm text-green-800">
                      <p className="font-medium mb-1">Verified Organization</p>
                      <p>
                        Your organization has been verified! You can now create pet listings and receive adoption applications.
                      </p>
                      {profile.verified_at && (
                        <p className="mt-1 text-xs">
                          Verified on {new Date(profile.verified_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Organization details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Organization Type</h3>
                  <p className="text-gray-900">{getOrganizationTypeLabel(profile.organization_type)}</p>
                </div>

                {profile.registration_number && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Registration Number</h3>
                    <p className="text-gray-900">{profile.registration_number}</p>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Physical Address</h3>
                  <p className="text-gray-900">{profile.physical_address}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Phone Number</h3>
                  <p className="text-gray-900">{profile.phone}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Subscription Tier</h3>
                  <p className="text-gray-900">{getSubscriptionTierLabel(profile.subscription_tier)}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Member Since</h3>
                  <p className="text-gray-900">{new Date(profile.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {profile.description && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">About</h3>
                  <p className="text-gray-900 whitespace-pre-wrap">{profile.description}</p>
                </div>
              )}

              {/* Action buttons */}
              {profile.verification_status === 'verified' && (
                <div className="flex gap-4 pt-4 border-t">
                  <Button onClick={() => router.push('/pets/create')}>
                    Create Pet Listing
                  </Button>
                  <Button variant="secondary" onClick={() => router.push('/organization/edit')}>
                    Edit Profile
                  </Button>
                </div>
              )}

              {profile.verification_status === 'rejected' && (
                <div className="flex gap-4 pt-4 border-t">
                  <Button onClick={() => router.push('/organization/edit')}>
                    Update Profile
                  </Button>
                </div>
              )}
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
