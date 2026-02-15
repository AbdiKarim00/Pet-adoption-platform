import React from 'react';

interface VerifiedBadgeProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  size = 'md',
  className = ''
}) => {
  const sizeMap = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  const iconSize = sizeMap[size];

  return (
    <span
      className={`inline-flex items-center justify-center ${className}`}
      title="Verified Organization"
      aria-label="Verified Organization"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Savannah Teal brand color */}
        <g fill="#0d9488">
          {/* Main pad */}
          <ellipse cx="12" cy="16" rx="4" ry="3.5" />

          {/* Top left toe */}
          <ellipse cx="7" cy="10" rx="2" ry="2.5" />

          {/* Top middle-left toe */}
          <ellipse cx="10" cy="8" rx="2" ry="2.5" />

          {/* Top middle-right toe */}
          <ellipse cx="14" cy="8" rx="2" ry="2.5" />

          {/* Top right toe */}
          <ellipse cx="17" cy="10" rx="2" ry="2.5" />
        </g>
      </svg>
    </span>
  );
};
