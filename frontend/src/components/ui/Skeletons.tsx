'use client';

import React from 'react';
import { Skeleton } from './Skeleton';

/**
 * Card Skeleton
 * 
 * A skeleton component that mimics a card layout with header, content, and footer.
 */
export function CardSkeleton() {
  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="flex gap-2 pt-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-24" />
      </div>
    </div>
  );
}

/**
 * List Item Skeleton
 * 
 * A skeleton component that mimics a list item with avatar and text.
 */
export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 glass-card">
      <Skeleton className="h-12 w-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-8 w-16" />
    </div>
  );
}

/**
 * Table Row Skeleton
 * 
 * A skeleton component that mimics a table row.
 */
export function TableRowSkeleton({ columns = 4 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="p-4">
          <Skeleton className="h-4 w-3/4" />
        </td>
      ))}
    </tr>
  );
}

/**
 * Form Field Skeleton
 * 
 * A skeleton component that mimics a form field with label and input.
 */
export function FormFieldSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

/**
 * Image Skeleton
 * 
 * A skeleton component that mimics an image placeholder.
 */
export function ImageSkeleton({ width = '100%', height = '200px' }: { width?: string; height?: string }) {
  return (
    <div style={{ width, height }}>
      <Skeleton className="h-full w-full rounded-lg" />
    </div>
  );
}

/**
 * Button Skeleton
 * 
 * A skeleton component that mimics a button.
 */
export function ButtonSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'h-8 w-24',
    md: 'h-10 w-32',
    lg: 'h-12 w-48',
  };

  return <Skeleton className={sizes[size]} />;
}
