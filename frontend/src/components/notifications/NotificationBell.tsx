'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api-endpoints';
import { logger } from '@/lib/logger';
import { Notification } from '@/types';
import { NotificationDropdown } from './NotificationDropdown';

export const NotificationBell: React.FC = () => {
  const { data: session } = useSession();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!session) return;

    try {
      const response = await apiClient.get<{ unread_count: number }>(
        API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT
      );
      setUnreadCount(response.data.unread_count);
    } catch (error) {
      logger.apiError(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT, error as Error, {
        userId: session.user?.id,
      });
    }
  }, [session]);

  // Fetch notifications when dropdown opens
  const fetchNotifications = async () => {
    if (!session) return;

    setLoading(true);
    try {
      const response = await apiClient.get<{ notifications: Notification[] }>(
        API_ENDPOINTS.NOTIFICATIONS.LIST
      );
      setNotifications(response.data.notifications);
    } catch (error) {
      logger.apiError(API_ENDPOINTS.NOTIFICATIONS.LIST, error as Error, {
        userId: session.user?.id,
      });
      // Set empty array on error to prevent UI issues
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session) return;

    fetchUnreadCount().catch((error) => {
      logger.error('Failed to fetch unread count', error);
    });
    const interval = setInterval(() => {
      fetchUnreadCount().catch((error) => {
        logger.error('Failed to fetch unread count in interval', error);
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [session, fetchUnreadCount]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen) {
      fetchNotifications().catch((error) => {
        logger.error('Failed to fetch notifications on toggle', error);
      });
    }
    setIsOpen(!isOpen);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId));

      // Update local state
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );

      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      logger.apiError(
        API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId),
        error as Error,
        { notificationId }
      );
      // Show user-friendly error message
      alert('Failed to mark notification as read. Please try again.');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await apiClient.put(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);

      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      logger.apiError(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, error as Error);
      // Show user-friendly error message
      alert('Failed to mark all notifications as read. Please try again.');
    }
  };

  if (!session) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleToggle}
        className="relative p-2 text-gray-600 hover:text-[#0066CC] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0066CC] rounded"
        aria-label="Notifications"
      >
        {/* Bell Icon */}
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <NotificationDropdown
          notifications={notifications}
          loading={loading}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};
