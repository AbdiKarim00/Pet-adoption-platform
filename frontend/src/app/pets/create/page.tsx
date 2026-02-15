'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { PetListingForm } from '@/components/pets/PetListingForm';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import { PetListing } from '@/types';

import { GuardianSpinner } from '@/components/ui/GuardianSpinner';

export default function CreatePetListingPage() {
  const router = useRouter();
  const { status } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (status === 'loading') {
    return <GuardianSpinner message="Preparing Rescue Ledger..." fullScreen />;
  }

  if (status === 'unauthenticated') {
    router.push('/auth/login');
    return null;
  }

  const handleSubmit = async (data: Partial<PetListing>, photos: File[]) => {
    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();

      // Add text fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });

      // Add photos
      photos.forEach(photo => {
        formData.append('photos', photo);
      });

      const response = await apiClient.post<PetListing>('/api/listings', formData);

      // Redirect to the created listing
      router.push(`/pets/${response.data.id}`);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to initiate rescue mission' : 'Failed to initiate rescue mission');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Create Pet Listing</h1>
          <p className="mt-2 text-gray-600">
            Add a new pet to your organization&apos;s listings
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="card">
          <div className="card-body">
            <PetListingForm
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              submitLabel="Create Listing"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
