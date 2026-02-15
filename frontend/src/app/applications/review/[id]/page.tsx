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
import { ApplicationReviewForm } from '@/components/applications/ApplicationReviewForm';

export default function ApplicationReviewPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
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
          setError('You do not have permission to review this application');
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
      router.push(`/auth/login?callbackUrl=/applications/review/${applicationId}`);
      return;
    }

    if (status === 'authenticated') {
      const userRole = session?.user?.role;
      if (userRole !== 'shelter_staff' && userRole !== 'rescuer') {
        setError('Only shelter staff and rescuers can review applications');
        setLoading(false);
        return;
      }

      if (applicationId) {
        fetchApplicationDetails();
      }
    }
  }, [applicationId, status, session, router, fetchApplicationDetails]);

  const handleReviewSuccess = () => {
    router.push('/applications/manage');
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
                <Link href="/applications/manage">
                  <Button variant="primary">Manage Applications</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const canReview = application.status === 'pending';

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
          Back to Applications
        </button>

        <div className="card mb-6">
          <div className="card-header">
            <h1 className="text-2xl font-bold text-gray-900">Review Application</h1>
          </div>
          <div className="card-body">
            {/* Pet Information */}
            {application.listing && (
              <div className="mb-6">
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

            {/* Applicant Information */}
            <div className="border-t border-gray-200 pt-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Applicant Information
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

            {/* Review Form or Status */}
            {canReview ? (
              <div className="border-t border-gray-200 pt-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Review Decision</h2>
                <ApplicationReviewForm
                  application={application}
                  onSuccess={handleReviewSuccess}
                />
              </div>
            ) : (
              <div className="border-t border-gray-200 pt-6">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-6 h-6 text-gray-600 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        Application Already Reviewed
                      </h3>
                      <p className="text-sm text-gray-700">
                        This application has been {application.status}.
                        {application.reviewed_at &&
                          ` Reviewed on ${formatDate(application.reviewed_at)}.`}
                      </p>
                      {application.review_reason && (
                        <p className="text-sm text-gray-700 mt-2">
                          Reason: {application.review_reason}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
