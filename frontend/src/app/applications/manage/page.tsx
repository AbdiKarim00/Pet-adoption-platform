'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { Application } from '@/types';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { isAxiosError } from 'axios';
import { getFallbackImage } from '@/lib/images';

export default function ManageApplicationsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<Application[]>(API_ENDPOINTS.APPLICATIONS.LIST);
      setApplications(response.data);
    } catch (err) {
      logger.apiError(API_ENDPOINTS.APPLICATIONS.LIST, err as Error, {
        userId: session?.user?.id,
      });
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/applications/manage');
      return;
    }

    if (status === 'authenticated') {
      const userRole = session?.user?.role;
      if (userRole !== 'shelter_staff' && userRole !== 'rescuer') {
        setError('Only shelter staff and rescuers can access this page');
        setLoading(false);
        return;
      }
      fetchApplications();
    }
  }, [status, session, router, fetchApplications]);

  const updatePriority = async (applicationId: string, newPriority: number) => {
    try {
      await apiClient.patch(API_ENDPOINTS.APPLICATIONS.UPDATE_PRIORITY(applicationId), { priority: newPriority });
      fetchApplications(); // Refresh to see updated queue positions
    } catch (err: unknown) {
      logger.apiError(
        API_ENDPOINTS.APPLICATIONS.UPDATE_PRIORITY(applicationId),
        err as Error,
        { applicationId, newPriority }
      );
      alert(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to update priority' : 'Failed to update priority');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'In Queue', class: 'bg-amber-50 text-amber-600 border-amber-100' },
      approved: { label: 'Success', class: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
      rejected: { label: 'Closed', class: 'bg-slate-50 text-slate-400 border-slate-100' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md border ${config.class}`}>{config.label}</span>;
  };

  const filteredApplications = applications.filter((app) => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] py-12">
        <div className="max-w-6xl mx-auto px-4 animate-pulse space-y-8">
          <div className="h-12 bg-slate-200 rounded-xl w-1/3"></div>
          <div className="h-64 bg-slate-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Application Command</h1>
            <p className="text-slate-500 mt-2 font-medium">Manage the adoption queue and find perfect matches.</p>
          </div>

          <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === tab ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-[10px] font-black uppercase tracking-widest text-center">
            ⚠️ {error}
          </div>
        )}

        {filteredApplications.length === 0 ? (
          <div className="glass-card p-20 text-center">
            <p className="text-slate-400 font-bold uppercase tracking-widest">System Clear</p>
            <h3 className="text-xl font-black text-slate-800 mt-2">No applications in this category.</h3>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((app) => (
              <div key={app.id} className="glass-card overflow-hidden group border border-slate-100">
                <div className="flex flex-col md:flex-row">
                  {/* Pet Preview */}
                  <div className="relative w-full md:w-32 h-32 md:h-auto overflow-hidden">
                    <Image
                      src={app.listing?.photos?.[0] || getFallbackImage(app.listing?.id)}
                      alt="Pet"
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 p-6">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-black text-slate-800">{app.listing?.name || 'Unknown Pet'}</h3>
                          {getStatusBadge(app.status)}
                        </div>
                        <p className="text-sm font-bold text-slate-500 mt-1">Applicant: <span className="text-blue-600">{((app as unknown) as { adopter_name: string }).adopter_name || 'Verified User'}</span></p>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Queue Position</p>
                          <p className="text-2xl font-black text-slate-800">#{app.queue_position || '--'}</p>
                        </div>
                        <div className="h-10 w-px bg-slate-100" />
                        <div className="text-center">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Suitability</p>
                          <select
                            value={app.priority_level}
                            onChange={(e) => updatePriority(app.id, parseInt(e.target.value))}
                            className="bg-transparent text-sm font-black text-blue-600 cursor-pointer focus:outline-none"
                          >
                            <option value={0}>Normal</option>
                            <option value={1}>High Priority</option>
                            <option value={2}>Essential Match</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase">
                          <span className="text-xs">📅</span> {new Date(app.created_at).toLocaleDateString()}
                        </div>
                        {app.priority_level > 0 && (
                          <span className="bg-blue-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">Priority Listing</span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <Link href={`/pets/${app.listing_id}`} className="px-4 py-2 text-xs font-black text-slate-400 uppercase hover:text-slate-600 transition-colors">
                          View Pet
                        </Link>
                        <Link href={`/applications/review/${app.id}`}>
                          <button className="btn-premium-primary text-xs py-2 px-6">
                            {app.status === 'pending' ? 'Review & Decision' : 'View Archive'}
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
