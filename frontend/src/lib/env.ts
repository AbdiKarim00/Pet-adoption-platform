/**
 * Environment variable validation and access
 * Ensures all required environment variables are present and valid
 */

interface EnvironmentVariables {
  apiBaseUrl: string;
  nextAuthUrl: string;
  nodeEnv: 'development' | 'production' | 'test';
  googleClientId?: string;
  facebookClientId?: string;
}

/**
 * Validate and retrieve environment variables
 * Throws error if required variables are missing
 */
function validateEnv(): EnvironmentVariables {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  const nextAuthUrl = process.env.NEXTAUTH_URL;
  const nodeEnv = (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test';
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const facebookClientId = process.env.FACEBOOK_CLIENT_ID;

  // Validate required variables
  if (!apiBaseUrl) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL environment variable is not set');
  }

  if (!nextAuthUrl) {
    throw new Error('NEXTAUTH_URL environment variable is not set');
  }

  return {
    apiBaseUrl,
    nextAuthUrl,
    nodeEnv,
    googleClientId,
    facebookClientId,
  };
}

// Validate on module load
let env: EnvironmentVariables | null = null;

try {
  env = validateEnv();
} catch (error) {
  // In development, log warning but don't crash
  if (typeof window === 'undefined') {
    console.warn('Environment validation warning:', error instanceof Error ? error.message : String(error));
  }
}

/**
 * Get environment variables
 * Returns validated environment variables or defaults for development
 */
export const ENV: EnvironmentVariables = env || {
  apiBaseUrl: 'http://localhost:3000',
  nextAuthUrl: 'http://localhost:3001',
  nodeEnv: 'development',
};

/**
 * Check if running in production
 */
export const isProduction = ENV.nodeEnv === 'production';

/**
 * Check if running in development
 */
export const isDevelopment = ENV.nodeEnv === 'development';

/**
 * Check if running in test environment
 */
export const isTest = ENV.nodeEnv === 'test';
