import React from 'react';
import Link from 'next/link';
import { OrganizationProfile } from '@/types';
import { VerifiedBadge } from './VerifiedBadge';

interface OrganizationCardProps {
  organization: OrganizationProfile;
  showDescription?: boolean;
  className?: string;
}

export const OrganizationCard: React.FC<OrganizationCardProps> = ({
  organization,
  showDescription = true,
  className = '',
}) => {
  const getOrganizationTypeLabel = (type: string) => {
    switch (type) {
      case 'shelter':
        return 'Animal Shelter';
      case 'ngo':
        return 'NGO';
      case 'independent_rescuer':
        return 'Independent Rescuer';
      default:
        return type;
    }
  };

  return (
    <div className={`card rounded-none overflow-hidden ${className}`}>
      <div className="card-body">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">
              <Link
                href={`/organization/${organization.id}`}
                className="hover:text-[#0066CC] transition-colors"
              >
                {organization.organization_name}
              </Link>
            </h3>
            {organization.verification_status === 'verified' && (
              <VerifiedBadge size="md" />
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <span>{getOrganizationTypeLabel(organization.organization_type)}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>{organization.physical_address}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
              />
            </svg>
            <span>{organization.phone}</span>
          </div>
        </div>

        {showDescription && organization.description && (
          <p className="mt-3 text-sm text-gray-700 line-clamp-3">
            {organization.description}
          </p>
        )}
      </div>
    </div>
  );
};
