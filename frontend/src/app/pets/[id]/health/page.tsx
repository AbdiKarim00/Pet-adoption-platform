'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { PetListing } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { HealthRecordsManager } from '@/components/health';
import { Button } from '@/components/ui/Button';

export default function PetHealthRecordsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [pet, setPet] = useState<PetListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const petId = params.id as string;

  const fetchPetDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<PetListing>(API_ENDPOINTS.LISTINGS.DETAIL(petId));
      setPet(response.data);
    } catch (err) {
      logger.apiError(API_ENDPOINTS.LISTINGS.DETAIL(petId), err as Error, { petId });
      setError('Failed to load pet details. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [petId]);

  useEffect(() => {
    if (petId) {
      fetchPetDetails();
    }
  }, [petId, fetchPetDetails]);

  const canManage =
    status === 'authenticated' &&
    pet?.organization?.user_id === session?.user?.id;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/3 mb-6"></div>
            <div className="space-y-4">
              <div className="h-32 bg-gray-300 rounded"></div>
              <div className="h-64 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !pet) {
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
                {error || 'Pet not found'}
              </h3>
              <div className="mt-6">
                <Button variant="secondary" onClick={() => router.back()}>
                  Go Back
                </Button>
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
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <Link href="/pets" className="hover:text-[#0066CC]">
            Pets
          </Link>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <Link href={`/pets/${petId}`} className="hover:text-[#0066CC]">
            {pet.name}
          </Link>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-gray-900 font-medium">Health Records</span>
        </nav>

        {/* Pet Info Header */}
        <div className="card mb-6">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  Health Records for {pet.name}
                </h1>
                <p className="text-gray-600">
                  View and manage medical history, vaccinations, and health documents
                </p>
              </div>
              <Link href={`/pets/${petId}`}>
                <Button variant="secondary">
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
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                  Back to Pet
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Health Records Manager */}
        <HealthRecordsManager listingId={petId} canManage={canManage} />
      </div>
    </div>
  );
}
