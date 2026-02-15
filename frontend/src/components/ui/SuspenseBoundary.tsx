'use client';

import React, { Suspense } from 'react';
import { logger } from '@/lib/logger';

interface SuspenseBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Suspense Boundary Component
 * 
 * Catches errors in suspended components and displays a fallback UI.
 * Wraps React's Suspense with additional error handling.
 */
export class SuspenseBoundary extends React.Component<
  SuspenseBoundaryProps,
  State
> {
  constructor(props: SuspenseBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    logger.error('Suspense Boundary caught an error', error, {
      componentStack: errorInfo.componentStack,
      suspenseBoundary: true,
    });

    if (this.props.onError) {
      this.props.onError(error);
    }
  }

  reset = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[200px] flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
              <svg
                className="w-8 h-8 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Unable to load content
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Something went wrong while loading this content.
              </p>
            </div>
            <button
              onClick={this.reset}
              className="btn-premium-secondary px-4 py-2 text-sm"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    return (
      <Suspense fallback={this.props.fallback}>{this.props.children}</Suspense>
    );
  }
}

/**
 * Default Suspense Fallback
 * 
 * A simple loading indicator for use with Suspense.
 */
export function DefaultSuspenseFallback() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading...</p>
      </div>
    </div>
  );
}
