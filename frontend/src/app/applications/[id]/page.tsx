'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { Application } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import { Button } from '@/components/ui/Button';

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { status } = useSession();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applicationId = params.id as string;

  const fetchApplicationDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<Application>(API_ENDPOINTS.APPLICATIONS.DETAIL(applicationId));
      setApplication(response.data);
    } catch (err: unknown) {
      logger.apiError(API_ENDPOINTS.APPLICATIONS.DETAIL(applicationId), err as Error, {
        applicationId,
      });
      if (isAxiosError(err)) {
        if (err.response?.status === 404) {
          setError('Application not found');
        } else if (err.response?.status === 403) {
          setError('You do not have permission to view this application');
        } else {
          setError(err.response?.data?.error?.message || 'Failed to load application details');
        }
      } else {
        setError('Failed to load application details');
      }
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/auth/login?callbackUrl=/applications/${applicationId}`);
      return;
    }

    if (status === 'authenticated' && applicationId) {
      fetchApplicationDetails();
    }
  }, [applicationId, status, router, fetchApplicationDetails]);

  const getStatusBadge = () => {
    if (!application) return null;

    const statusConfig = {
      pending: { label: 'Pending Review', class: 'badge-warning' },
      approved: { label: 'Approved', class: 'badge-success' },
      rejected: { label: 'Rejected', class: 'badge-danger' },
    };

    const config = statusConfig[application.status];
    return <span className={`badge ${config.class} text-base px-4 py-2`}>{config.label}</span>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="card">
            <div className="card-body">
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-gray-300 rounded w-1/3"></div>
                <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                <div className="h-32 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="card">
            <div className="card-body text-center py-12">
              <svg
                className="mx-auto h-12 w-12 text-red-500"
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
              <h3 className="mt-2 text-lg font-medium text-gray-900">
                {error || 'Application not found'}
              </h3>
              <div className="mt-6 flex gap-3 justify-center">
                <Button variant="secondary" onClick={() => router.back()}>
                  Go Back
                </Button>
                <Link href="/applications">
                  <Button variant="primary">My Applications</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>

        {/* Application Status Card */}
        <div className="card mb-6">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Application Details</h1>
              {getStatusBadge()}
            </div>
          </div>
          <div className="card-body">
            {/* Status Message */}
            {application.status === 'pending' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-yellow-900 mb-1">
                      Application Under Review
                    </h3>
                    <p className="text-sm text-yellow-800">
                      The shelter is reviewing your application. You will be notified once a
                      decision is made.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {application.status === 'approved' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5"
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
                  <div>
                    <h3 className="font-semibold text-green-900 mb-1">
                      Congratulations! Your Application Was Approved
                    </h3>
                    <p className="text-sm text-green-800">
                      The shelter has approved your application. They will contact you to arrange
                      the next steps for adoption.
                    </p>
                    {application.reviewed_at && (
                      <p className="text-sm text-green-700 mt-2">
                        Approved on {formatDate(application.reviewed_at)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {application.status === 'rejected' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-red-900 mb-1">
                      Application Not Approved
                    </h3>
                    {application.review_reason && (
                      <p className="text-sm text-red-800 mb-2">
                        Reason: {application.review_reason}
                      </p>
                    )}
                    <p className="text-sm text-red-700">
                      Don&apos;t be discouraged! You can browse other pets that might be a better match.
                    </p>
                    {application.reviewed_at && (
                      <p className="text-sm text-red-700 mt-2">
                        Reviewed on {formatDate(application.reviewed_at)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Pet Information */}
            {application.listing && (
              <div className="border-t border-gray-200 pt-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Pet Information</h2>
                <Link
                  href={`/pets/${application.listing.id}`}
                  className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:border-[#0066CC] transition-colors"
                >
                  {application.listing.photos && application.listing.photos[0] && (
                    <div className="relative w-24 h-24 flex-shrink-0 rounded overflow-hidden">
                      <Image
                        src={application.listing.photos[0]}
                        alt={application.listing.name}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {application.listing.name}
                    </h3>
                    <p className="text-sm text-gray-600 capitalize">
                      {application.listing.species}
                      {application.listing.breed && ` • ${application.listing.breed}`}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">{application.listing.location}</p>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-400 flex-shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              </div>
            )}

            {/* Application Details */}
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Your Application Information
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Contact Phone</p>
                  <p className="text-gray-900">{application.contact_phone}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Housing Situation</p>
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {application.housing_situation}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Pet Experience</p>
                  <p className="text-gray-900 whitespace-pre-wrap">{application.pet_experience}</p>
                </div>

                {application.references && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">References</p>
                    <p className="text-gray-900 whitespace-pre-wrap">{application.references}</p>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Submitted on {formatDate(application.created_at)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link href="/applications">
            <Button variant="secondary">View All My Applications</Button>
          </Link>
          {application.status === 'rejected' && (
            <Link href="/pets">
              <Button variant="primary">Browse Other Pets</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
