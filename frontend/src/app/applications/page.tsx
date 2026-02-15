'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { Application } from '@/types';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { getFallbackImage } from '@/lib/images';

export default function MyApplicationsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<Application[]>(API_ENDPOINTS.APPLICATIONS.MY_APPLICATIONS);
      setApplications(response.data);
    } catch (err) {
      logger.apiError(API_ENDPOINTS.APPLICATIONS.MY_APPLICATIONS, err as Error, {
        userId: session?.user?.id,
      });
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/applications');
      return;
    }

    if (status === 'authenticated') {
      if (session?.user?.role !== 'adopter') {
        setError('Only adopters can view this page');
        setLoading(false);
        return;
      }
      fetchApplications();
    }
  }, [status, session, router, fetchApplications]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'In Queue', class: 'badge-pending' },
      approved: { label: 'Success', class: 'badge-verified' },
      rejected: { label: 'Closed', class: 'bg-slate-100 text-slate-500' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <span className={`badge-premium ${config.class} px-3 py-1 text-[10px]`}>{config.label}</span>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-10 bg-slate-200 rounded w-1/4"></div>
            <div className="h-40 bg-slate-200 rounded-2xl"></div>
            <div className="h-40 bg-slate-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F8FAFC] py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Success Stories in Progress</h1>
              <p className="text-slate-500 mt-2 font-medium">Track your journey to finding your new best friend.</p>
            <div className="mt-8">
              <Link href="/pets">
                <button className="btn-premium-primary">Find a Pet</button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6">
            {applications.map((application) => (
              <Link
                key={application.id}
                href={`/applications/${application.id}`}
                className="glass-card p-6 flex flex-col md:flex-row gap-6 hover-lift group border border-slate-100"
              >
                {/* Pet Photo */}
                <div className="relative w-full md:w-32 h-32 flex-shrink-0 rounded-2xl overflow-hidden shadow-sm">
                  <Image
                    src={application.listing?.photos?.[0] || getFallbackImage(application.listing?.id)}
                    alt={application.listing?.name || 'Pet'}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    sizes="128px"
                  />
                </div>

                {/* Application Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-black text-slate-800">
                          {application.listing?.name || 'Pet'}
                        </h3>
                        {getStatusBadge(application.status)}
                      </div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {application.listing?.species || 'Unknown'} • {application.listing?.breed || 'Mixed'}
                      </p>
                    </div>

                    {application.status === 'pending' && (
                      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2 text-center md:text-right">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Queue Position</p>
                        <p className="text-2xl font-black text-blue-600">#{application.queue_position || '?'}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-6 mt-4 md:mt-0 pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <span className="text-slate-300">📅</span>
                      <span>Submitted {formatDate(application.created_at)}</span>
                    </div>

                    {application.status === 'approved' ? (
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
                        <span className="animate-bounce">✨</span>
                        <span>Shelter is expecting you! Check your email.</span>
                      </div>
                    ) : application.status === 'rejected' ? (
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                        <span>Listing closed for this application</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs font-bold text-blue-500">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        <span>In Review by Organization</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-center md:pl-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <style jsx global>{`
        .badge-pending {
          @apply bg-amber-50 text-amber-600 border border-amber-100;
        }
        .badge-verified {
          @apply bg-emerald-50 text-emerald-600 border border-emerald-100;
        }
      `}</style>
    </ErrorBoundary>
  );
}
