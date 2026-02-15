'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { PetListing } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { Button } from '@/components/ui/Button';
import { ApplicationForm } from '@/components/applications/ApplicationForm';

function ApplicationCreateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [pet, setPet] = useState<PetListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const petId = searchParams.get('petId');

  const fetchPetDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<PetListing>(API_ENDPOINTS.LISTINGS.DETAIL(petId!));

      if (response.data.status !== 'available') {
        setError('This pet is no longer available for adoption.');
      } else {
        setPet(response.data);
      }
    } catch (err) {
      logger.apiError(API_ENDPOINTS.LISTINGS.DETAIL(petId!), err as Error, { petId });
      setError('Failed to load pet details. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [petId]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/auth/login?callbackUrl=/applications/create?petId=${petId}`);
      return;
    }

    if (status === 'authenticated' && session?.user?.role !== 'adopter') {
      setError('Only adopters can submit adoption applications.');
      setLoading(false);
      return;
    }

    if (petId && status === 'authenticated') {
      fetchPetDetails();
    }
  }, [petId, status, session, router, fetchPetDetails]);

  const handleSubmitSuccess = (applicationId: string) => {
    router.push(`/applications/${applicationId}`);
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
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

  if (error || !pet) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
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
                {error || 'Unable to load application form'}
              </h3>
              <div className="mt-6 flex gap-3 justify-center">
                <Button variant="secondary" onClick={() => router.back()}>
                  Go Back
                </Button>
                <Link href="/pets">
                  <Button variant="primary">Browse Pets</Button>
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
      <div className="max-w-3xl mx-auto px-4">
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

        <div className="card mb-6">
          <div className="card-header">
            <h1 className="text-2xl font-bold text-gray-900">Adoption Application</h1>
          </div>
          <div className="card-body">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <svg
                  className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5"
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
                  <h3 className="font-semibold text-blue-900 mb-1">
                    Applying to adopt: {pet.name}
                  </h3>
                  <p className="text-sm text-blue-800">
                    Please provide complete and accurate information. The shelter will review your
                    application and contact you.
                  </p>
                </div>
              </div>
            </div>

            <ApplicationForm pet={pet} onSuccess={handleSubmitSuccess} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ApplicationCreatePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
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
    }>
      <ApplicationCreateContent />
    </Suspense>
  );
}
