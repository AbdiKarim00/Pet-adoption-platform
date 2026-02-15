'use client';

import { useState } from 'react';
import { DonationModal } from '@/components/donations';

export default function DonationsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Example data - in a real app, this would come from props or API
  const exampleOrganization = {
    id: 'org-123',
    name: 'Happy Paws Shelter',
  };

  const exampleListing = {
    id: 'pet-456',
    name: 'Max',
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Support Animal Welfare
          </h1>
          <p className="text-lg text-gray-600">
            Your donations help provide food, shelter, medical care, and love to
            animals in need across Kenya.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Donate to Organization */}
          <div className="card">
            <div className="card-body">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Donate to Organization
                  </h3>
                  <p className="text-sm text-gray-500">
                    Support {exampleOrganization.name}
                  </p>
                </div>
              </div>
              <p className="text-gray-600 mb-6">
                Your donation helps this organization continue their important
                work rescuing and caring for animals in need.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn btn-primary w-full"
              >
                Make a Donation
              </button>
            </div>
          </div>

          {/* Donate to Specific Pet */}
          <div className="card">
            <div className="card-body">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Donate for a Pet
                  </h3>
                  <p className="text-sm text-gray-500">
                    Help {exampleListing.name} find a home
                  </p>
                </div>
              </div>
              <p className="text-gray-600 mb-6">
                Your donation will directly support the care and adoption
                process for this specific pet.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn btn-success w-full"
              >
                Donate for {exampleListing.name}
              </button>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            How Your Donation Helps
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Food & Supplies</h3>
              <p className="text-sm text-gray-600">
                Provide nutritious food and essential supplies for rescued animals
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Medical Care</h3>
              <p className="text-sm text-gray-600">
                Cover veterinary costs, vaccinations, and emergency treatments
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg
                  className="w-8 h-8 text-purple-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Shelter & Care</h3>
              <p className="text-sm text-gray-600">
                Maintain safe shelters and provide loving care until adoption
              </p>
            </div>
          </div>
        </div>

        {/* Transparency Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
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
              <h3 className="font-semibold text-blue-900 mb-2">
                Transparent Donations
              </h3>
              <p className="text-sm text-blue-800">
                A small platform fee is deducted from each donation to maintain
                shown before you complete your donation, and you&apos;ll receive a
                detailed receipt via email.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Donation Modal */}
      <DonationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        recipientId={exampleOrganization.id}
        recipientName={exampleOrganization.name}
        listingId={exampleListing.id}
        listingName={exampleListing.name}
      />
    </div>
  );
}
