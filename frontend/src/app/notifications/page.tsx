'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { GuardianSpinner } from '@/components';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS, buildUrl } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { Notification } from '@/types';
import { NotificationList } from '@/components/notifications/NotificationList';

export default function NotificationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const url = buildUrl(API_ENDPOINTS.NOTIFICATIONS.LIST, {
        unread_only: filter === 'unread' ? 'true' : undefined,
        limit: 100,
      });

      const response = await apiClient.get<{ notifications: Notification[] }>(url);
      setNotifications(response.data.notifications);
    } catch (error) {
      logger.apiError(API_ENDPOINTS.NOTIFICATIONS.LIST, error as Error, {
        filter,
        userId: session?.user?.id,
      });
    } finally {
      setLoading(false);
    }
  }, [filter, session]);

  useEffect(() => {
    if (session) {
      fetchNotifications();
    }
  }, [session, fetchNotifications]);

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId));

      // Update local state
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
    } catch (error) {
      logger.apiError(
        API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId),
        error as Error,
        { notificationId }
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);

      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      logger.apiError(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, error as Error);
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.DELETE(notificationId));

      // Remove from local state
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      logger.apiError(
        API_ENDPOINTS.NOTIFICATIONS.DELETE(notificationId),
        error as Error,
        { notificationId }
      );
    }
  };

  if (status === 'loading' || !session) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <GuardianSpinner size="lg" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">
            Retrieving Guardian Alerts
          </p>
        </div>
      </MainLayout>
    );
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="mt-2 text-gray-600">
            Stay updated with your adoption applications, donations, and platform activities
          </p>
        </div>

        {/* Filter and Actions */}
        <div className="card mb-6">
          <div className="card-body">
            <div className="flex items-center justify-between flex-wrap gap-4">
              {/* Filter Tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded font-medium transition-colors ${filter === 'all'
                    ? 'bg-[#0066CC] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  All
                  <span className="ml-2 text-sm">({notifications.length})</span>
                </button>
                <button
                  onClick={() => setFilter('unread')}
                  className={`px-4 py-2 rounded font-medium transition-colors ${filter === 'unread'
                    ? 'bg-[#0066CC] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  Unread
                  <span className="ml-2 text-sm">({unreadCount})</span>
                </button>
              </div>

              {/* Actions */}
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="btn btn-secondary btn-sm"
                >
                  Mark all as read
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="card">
          <NotificationList
            notifications={notifications}
            loading={loading}
            onMarkAsRead={handleMarkAsRead}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </MainLayout>
  );
}
