'use client';

import { useState } from 'react';
import { DonationModal } from './DonationModal';
import { Button } from '@/components/ui/Button';

interface DonationButtonProps {
  recipientId: string;
  recipientName: string;
  listingId?: string;
  listingName?: string;
  variant?: 'primary' | 'secondary' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

/**
 * A button component that opens the donation modal when clicked.
 * This is a convenience component for easily adding donation functionality
 * to any page (organization profiles, pet listings, etc.)
 */
export const DonationButton: React.FC<DonationButtonProps> = ({
  recipientId,
  recipientName,
  listingId,
  listingName,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        className={className}
        onClick={() => setIsModalOpen(true)}
      >
        <svg
          className="w-5 h-5 mr-2 inline-block"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        Donate
      </Button>

      <DonationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        recipientId={recipientId}
        recipientName={recipientName}
        listingId={listingId}
        listingName={listingName}
      />
    </>
  );
};
