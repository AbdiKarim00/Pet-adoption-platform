import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface Config {
  env: string;
  port: number;
  apiBaseUrl: string;
  database: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
    ssl: boolean;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  upload: {
    dir: string;
    maxFileSize: number;
  };
  email: {
    service: string;
    apiKey: string;
    from: string;
    host: string;
    port: number;
    user: string;
    pass: string;
  };
  payment: {
    gateway: string;
    mpesa: {
      consumerKey: string;
      consumerSecret: string;
    };
    platformFeePercentage: number;
  };
  cors: {
    origin: string;
  };
  ssl: {
    enabled: boolean;
    keyPath: string;
    certPath: string;
  };
  security: {
    adminApiKey: string;
  };
}

const getEnv = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

// Ensure critical secrets are present in production
if (process.env.NODE_ENV === 'production') {
  const requiredSecrets = ['JWT_SECRET', 'DB_PASSWORD', 'ADMIN_API_KEY'];
  const missing = requiredSecrets.filter(key => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing critical environment variables in production: ${missing.join(', ')}`);
  }
}

const config: Config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000',
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'pawsconnect_dev',
    user: process.env.DB_USER || 'postgres',
    password: process.env.NODE_ENV === 'production'
      ? getEnv('DB_PASSWORD')
      : (process.env.DB_PASSWORD || 'postgres'),
    ssl: process.env.DB_SSL === 'true',
  },
  jwt: {
    secret: process.env.NODE_ENV === 'production'
      ? getEnv('JWT_SECRET')
      : (process.env.JWT_SECRET || 'dev-secret-do-not-use-in-prod'),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
  },
  email: {
    service: process.env.EMAIL_SERVICE || 'smtp',
    apiKey: process.env.EMAIL_API_KEY || '',
    from: process.env.EMAIL_FROM || 'noreply@pawsconnect.ke',
    host: process.env.EMAIL_HOST || 'localhost',
    port: parseInt(process.env.EMAIL_PORT || '1025', 10),
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
  },
  payment: {
    gateway: process.env.PAYMENT_GATEWAY || 'mpesa',
    mpesa: {
      consumerKey: process.env.MPESA_CONSUMER_KEY || '',
      consumerSecret: process.env.MPESA_CONSUMER_SECRET || '',
    },
    platformFeePercentage: parseFloat(process.env.PLATFORM_FEE_PERCENTAGE || '5'),
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  },
  ssl: {
    enabled: process.env.SSL_ENABLED === 'true',
    keyPath: process.env.SSL_KEY_PATH || './ssl/key.pem',
    certPath: process.env.SSL_CERT_PATH || './ssl/cert.pem',
  },
  security: {
    adminApiKey: process.env.NODE_ENV === 'production'
      ? getEnv('ADMIN_API_KEY')
      : (process.env.ADMIN_API_KEY || 'dev-admin-key'),
  },
};

export default config;
