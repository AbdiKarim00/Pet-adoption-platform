'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { PetListingForm } from '@/components/pets/PetListingForm';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import { PetListing } from '@/types';

import { GuardianSpinner } from '@/components/ui/GuardianSpinner';

export default function EditPetListingPage() {
  const router = useRouter();
  const params = useParams();
  const { status } = useSession();
  const [listing, setListing] = useState<PetListing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchListing = useCallback(async () => {
    try {
      const response = await apiClient.get<{ listing: PetListing }>(`/api/listings/${params.id}`);
      setListing(response.data.listing);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to fetch mission data' : 'Failed to fetch mission data');
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (status === 'authenticated' && params.id) {
      fetchListing();
    }
  }, [status, params.id, fetchListing]);

  if (status === 'loading' || isLoading) {
    return <GuardianSpinner message="Accessing Rescue Records..." fullScreen />;
  }

  if (status === 'unauthenticated') {
    router.push('/auth/login');
    return null;
  }

  if (error && !listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => router.push('/pets')}
            className="mt-4 btn btn-primary"
          >
            Back to Listings
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (data: Partial<PetListing>, _photos: File[]) => {
    setError(null);
    setIsSubmitting(true);

    try {
      // NOTE: For now, we only update text data in the PUT request
      // as the backend PUT /api/listings/:id does not yet handle photos
      await apiClient.put<PetListing>(
        `/api/listings/${params.id}`,
        data
      );

      // Redirect to the updated listing
      router.push(`/pets/${params.id}`);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to update mission data' : 'Failed to update mission data');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Edit Pet Listing</h1>
          <p className="mt-2 text-gray-600">
            Update information for {listing?.name}
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="card">
          <div className="card-body">
            {listing && (
              <PetListingForm
                initialData={listing}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                submitLabel="Update Listing"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
