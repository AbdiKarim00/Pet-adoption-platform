/**
 * API Endpoints
 * 
 * Centralized API endpoint definitions to avoid hardcoded URLs
 * throughout the application.
 */

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    OAUTH: '/api/auth/oauth',
    SESSIONS: '/api/auth/sessions',
    CSRF_TOKEN: '/api/auth/csrf-token',
  },

  // Users
  USERS: {
    PROFILE: '/api/users/profile',
    UPDATE_PROFILE: '/api/users/profile',
    CHANGE_PASSWORD: '/api/users/change-password',
    UPLOAD_AVATAR: '/api/users/avatar',
  },

  // Organizations
  ORGANIZATIONS: {
    LIST: '/api/organizations',
    CREATE: '/api/organizations',
    DETAIL: (id: string) => `/api/organizations/${id}`,
    UPDATE: (id: string) => `/api/organizations/${id}`,
    DELETE: (id: string) => `/api/organizations/${id}`,
    VERIFY: (id: string) => `/api/organizations/${id}/verify`,
    MY_ORGANIZATION: '/api/organizations/me',
    VERIFIED: '/api/organizations/verified',
  },

  // Pet Listings
  LISTINGS: {
    LIST: '/api/listings',
    CREATE: '/api/listings',
    DETAIL: (id: string) => `/api/listings/${id}`,
    UPDATE: (id: string) => `/api/listings/${id}`,
    DELETE: (id: string) => `/api/listings/${id}`,
    SEARCH: '/api/listings/search',
    FEATURED: '/api/listings/featured',
    FEATURE: (id: string) => `/api/listings/${id}/feature`,
    UNFEATURE: (id: string) => `/api/listings/${id}/unfeature`,
    MY_LISTINGS: '/api/listings/my-listings',
    UPLOAD_PHOTOS: (id: string) => `/api/listings/${id}/photos`,
  },

  // Applications
  APPLICATIONS: {
    LIST: '/api/applications',
    CREATE: '/api/applications',
    DETAIL: (id: string) => `/api/applications/${id}`,
    UPDATE: (id: string) => `/api/applications/${id}`,
    REVIEW: (id: string) => `/api/applications/${id}/review`,
    MY_APPLICATIONS: '/api/applications/my-applications',
    UPDATE_PRIORITY: (id: string) => `/api/applications/${id}/priority`,
  },

  // Health Records
  HEALTH_RECORDS: {
    LIST: (listingId: string) => `/api/health-records/listing/${listingId}`,
    CREATE: '/api/health-records',
    DETAIL: (id: string) => `/api/health-records/${id}`,
    UPDATE: (id: string) => `/api/health-records/${id}`,
    DELETE: (id: string) => `/api/health-records/${id}`,
    SUMMARY: (listingId: string) => `/api/health-records/listing/${listingId}/summary`,
    UPLOAD_DOCUMENTS: (id: string) => `/api/health-records/${id}/documents`,
  },

  // Donations
  DONATIONS: {
    LIST: '/api/donations',
    CREATE: '/api/donations',
    DETAIL: (id: string) => `/api/donations/${id}`,
    MY_DONATIONS: '/api/donations/my-donations',
    CALCULATE_FEES: '/api/donations/calculate-fees',
    INITIATE_PAYMENT: '/api/donations/initiate-payment',
  },

  // Foster
  FOSTER: {
    PROFILES: '/api/fosters/profiles',
    CREATE_PROFILE: '/api/fosters/profiles',
    MY_PROFILE: '/api/fosters/my-profile',
    UPDATE_PROFILE: (id: string) => `/api/fosters/profiles/${id}`,
    SEARCH: '/api/fosters/search',
    HISTORY: (userId: string) => `/api/fosters/history/${userId}`,
    STATS: (userId: string) => `/api/fosters/stats/${userId}`,
  },

  // Placements
  PLACEMENTS: {
    LIST: '/api/placements',
    CREATE: '/api/placements',
    DETAIL: (id: string) => `/api/placements/${id}`,
    UPDATE: (id: string) => `/api/placements/${id}`,
    COMPLETE: (id: string) => `/api/placements/${id}/complete`,
    CANCEL: (id: string) => `/api/placements/${id}/cancel`,
  },

  // Notifications
  NOTIFICATIONS: {
    LIST: '/api/notifications',
    UNREAD_COUNT: '/api/notifications/unread-count',
    MARK_READ: (id: string) => `/api/notifications/${id}/read`,
    MARK_ALL_READ: '/api/notifications/mark-all-read',
    DELETE: (id: string) => `/api/notifications/${id}`,
  },

  // Admin
  ADMIN: {
    DASHBOARD: '/api/admin/dashboard',
    USERS: '/api/admin/users',
    AUDIT_LOGS: '/api/admin/audit-logs',
    REPORTS: '/api/admin/reports',
    METRICS: '/api/admin/metrics',
  },

  // Public
  PUBLIC: {
    METRICS: '/api/public/metrics',
    COUNTIES: '/api/public/counties',
    SUB_COUNTIES: (countyId: number) => `/api/public/counties/${countyId}/sub-counties`,
  },
} as const;

/**
 * Helper to build query string from params
 */
export function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

/**
 * Helper to build URL with query params
 */
export function buildUrl(endpoint: string, params?: Record<string, any>): string {
  if (!params) return endpoint;
  return `${endpoint}${buildQueryString(params)}`;
}
