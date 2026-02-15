'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { StatusManager } from '@/components/pets/StatusManager';
import { FeaturedListingManager } from '@/components/pets/FeaturedListingManager';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import { PetListing, ListingStatus, OrganizationProfile } from '@/types';
import { Button } from '@/components/ui/Button';

export default function ManagePetListingPage() {
  const router = useRouter();
  const params = useParams();
  const { status } = useSession();
  const [listing, setListing] = useState<PetListing | null>(null);
  const [organization, setOrganization] = useState<OrganizationProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [listingResponse, orgResponse] = await Promise.all([
        apiClient.get<PetListing>(`/api/pet-listings/${params.id}`),
        apiClient.get<OrganizationProfile>('/api/organizations/my-profile')
      ]);
      setListing(listingResponse.data);
      setOrganization(orgResponse.data);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to load data' : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (status === 'authenticated' && params.id) {
      fetchData();
    }
  }, [status, params.id, fetchData]);

  const handleStatusChange = async (newStatus: ListingStatus) => {
    try {
      const response = await apiClient.patch<PetListing>(
        `/api/pet-listings/${params.id}/status`,
        { status: newStatus }
      );
      setListing(response.data);
    } catch (err: unknown) {
      throw new Error(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to update status' : 'Failed to update status');
    }
  };

  const handleListingUpdate = (updatedListing: PetListing) => {
    setListing(updatedListing);
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0066CC] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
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

  if (!listing) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Pet Listing</h1>
              <p className="mt-2 text-gray-600">{listing.name}</p>
            </div>
            <div className="flex gap-3">
              <Link href={`/pets/${listing.id}`}>
                <Button variant="secondary">View Public Page</Button>
              </Link>
              <Link href={`/pets/${listing.id}/edit`}>
                <Button variant="primary">Edit Details</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pet Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Photos */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold">Photos</h2>
              </div>
              <div className="card-body">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {listing.photos.map((photo, index) => (
                    <div key={index} className="relative w-full h-40">
                      <Image
                        src={photo}
                        alt={`${listing.name} photo ${index + 1}`}
                        fill
                        className="object-cover rounded-lg border border-gray-200"
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold">Pet Details</h2>
              </div>
              <div className="card-body">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Species</dt>
                    <dd className="mt-1 text-sm text-gray-900 capitalize">{listing.species}</dd>
                  </div>
                  {listing.breed && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Breed</dt>
                      <dd className="mt-1 text-sm text-gray-900">{listing.breed}</dd>
                    </div>
                  )}
                  {listing.gender && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Gender</dt>
                      <dd className="mt-1 text-sm text-gray-900 capitalize">{listing.gender}</dd>
                    </div>
                  )}
                  {(listing.age_years !== undefined || listing.age_months !== undefined) && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Age</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {listing.age_years ? `${listing.age_years} years ` : ''}
                        {listing.age_months ? `${listing.age_months} months` : ''}
                      </dd>
                    </div>
                  )}
                  {listing.size && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Size</dt>
                      <dd className="mt-1 text-sm text-gray-900 capitalize">{listing.size}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Location</dt>
                    <dd className="mt-1 text-sm text-gray-900">{listing.location}</dd>
                  </div>
                </dl>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <dt className="text-sm font-medium text-gray-500 mb-2">Description</dt>
                  <dd className="text-sm text-gray-900 whitespace-pre-wrap">{listing.description}</dd>
                </div>
              </div>
            </div>
          </div>

          {/* Status Management */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card sticky top-4">
              <div className="card-header">
                <h2 className="text-lg font-semibold">Status Management</h2>
              </div>
              <div className="card-body">
                <StatusManager
                  currentStatus={listing.status}
                  petName={listing.name}
                  onStatusChange={handleStatusChange}
                />
              </div>
            </div>

            {/* Featured Listing Management */}
            {organization && (
              <FeaturedListingManager
                listing={listing}
                subscriptionTier={organization.subscription_tier}
                onUpdate={handleListingUpdate}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
