'use client';

import React from 'react';

interface SkeletonProps {
  className?: string;
  animation?: 'pulse' | 'wave';
}

/**
 * Skeleton Component
 * 
 * A loading placeholder that displays a gray box with optional animation.
 * Used to indicate content is loading.
 */
export function Skeleton({ className = '', animation = 'pulse' }: SkeletonProps) {
  return (
    <div
      className={`animate-${animation} bg-slate-200 rounded ${className}`}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}
