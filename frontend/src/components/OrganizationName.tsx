import React from 'react';
import Link from 'next/link';
import { VerifiedBadge } from './VerifiedBadge';

interface OrganizationNameProps {
  organizationId: string;
  organizationName: string;
  isVerified: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLink?: boolean;
  className?: string;
}

export const OrganizationName: React.FC<OrganizationNameProps> = ({
  organizationId,
  organizationName,
  isVerified,
  size = 'md',
  showLink = true,
  className = '',
}) => {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const badgeSize = size === 'lg' ? 'md' : 'sm';

  const content = (
    <span className={`inline-flex items-center gap-2 ${sizeClasses[size]} ${className}`}>
      <span className={showLink ? 'hover:text-[#0066CC] transition-colors' : ''}>
        {organizationName}
      </span>
      {isVerified && <VerifiedBadge size={badgeSize} />}
    </span>
  );

  if (showLink) {
    return (
      <Link href={`/organization/${organizationId}`}>
        {content}
      </Link>
    );
  }

  return content;
};
