'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, GuardianSpinner } from '@/components';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';

interface DashboardStats {
    applicationsCount: number;
    unreadNotifications: number;
    savedPetsCount: number;
}

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const [stats, setStats] = useState<DashboardStats | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            if (status === 'authenticated') {
                try {
                    const [appsRes, notifRes] = await Promise.all([
                        apiClient.get<{ applications: unknown[] }>(API_ENDPOINTS.APPLICATIONS.MY_APPLICATIONS),
                        apiClient.get<{ unread_count: number }>(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT)
                    ]);

                    setStats({
                        applicationsCount: appsRes.data?.applications?.length || 0,
                        unreadNotifications: notifRes.data?.unread_count || 0,
                        savedPetsCount: 0 // Placeholder for now
                    });
                } catch (error: unknown) {
                    logger.apiError('Dashboard fetch', error as Error, {
                        userId: session?.user?.id,
                    });
                }
            }
        };
        fetchStats();
    }, [status, session]);

    if (status === 'loading') {
        return (
            <MainLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                    <GuardianSpinner size="lg" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">
                        Synchronizing Guardian Data
                    </p>
                </div>
            </MainLayout>
        );
    }

    if (!session) {
        return (
            <MainLayout>
                <div className="max-w-4xl mx-auto px-4 py-12 text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h1>
                    <p className="text-gray-600">You need to be logged in to view your dashboard.</p>
                </div>
            </MainLayout>
        );
    }

    return (
        <ErrorBoundary>
            <MainLayout>
                <div className="max-w-6xl mx-auto px-4 py-10">
                    <header className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Welcome back, {session.user?.name || 'User'}! 🐾
                        </h1>
                        <p className="text-gray-600">Here&apos;s what&apos;s happening with PawsConnect Kenya today.</p>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card>
                            <Card.Body>
                                <h3 className="text-lg font-semibold mb-2">My Applications</h3>
                                <p className="text-3xl font-bold text-[#0066CC]">
                                    {stats ? stats.applicationsCount : '...'}
                                </p>
                                <p className="text-sm text-gray-500 mt-2">Active adoption requests</p>
                            </Card.Body>
                        </Card>

                        <Card>
                            <Card.Body>
                                <h3 className="text-lg font-semibold mb-2">Saved Pets</h3>
                                <p className="text-3xl font-bold text-emerald-600">
                                    {stats ? stats.savedPetsCount : '...'}
                                </p>
                                <p className="text-sm text-gray-500 mt-2">Pets you&apos;re watching</p>
                            </Card.Body>
                        </Card>

                        <Card>
                            <Card.Body>
                                <h3 className="text-lg font-semibold mb-2">Messages</h3>
                                <p className="text-3xl font-bold text-orange-500">
                                    {stats ? stats.unreadNotifications : '...'}
                                </p>
                                <p className="text-sm text-gray-500 mt-2">New from shelters</p>
                            </Card.Body>
                        </Card>
                    </div>

                    <section className="mt-12 bg-white rounded-xl border border-gray-200 p-8 text-center">
                        <div className="text-5xl mb-4">🏡</div>
                        <h2 className="text-2xl font-bold mb-2">Start your adoption journey</h2>
                        <p className="text-gray-600 mb-6">Explore the pets waiting for a forever home near you.</p>
                        <a href="/pets" className="bg-[#0066CC] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#0052A3] transition-colors">
                            Browse Pets
                        </a>
                    </section>
                </div>
            </MainLayout>
        </ErrorBoundary>
    );
}
