import { ENV, SERVER_ENV, validateEnv, EnvironmentError } from '../env';

describe('Environment', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('validateEnv', () => {
    it('should throw error if NEXT_PUBLIC_API_BASE_URL is missing', () => {
      delete process.env.NEXT_PUBLIC_API_BASE_URL;
      expect(validateEnv).toThrow(EnvironmentError);
    });

    it('should throw error if NODE_ENV is invalid', () => {
      process.env.NODE_ENV = 'invalid';
      expect(validateEnv).toThrow(EnvironmentError);
    });

    it('should throw error if NEXTAUTH_URL is missing on server', () => {
      process.env.NODE_ENV = 'production';
      process.env.NEXT_PUBLIC_API_BASE_URL = 'http://localhost:3000';
      delete process.env.NEXTAUTH_URL;
      expect(validateEnv).toThrow(EnvironmentError);
    });

    it('should throw error if NEXTAUTH_SECRET is missing on server', () => {
      process.env.NODE_ENV = 'production';
      process.env.NEXT_PUBLIC_API_BASE_URL = 'http://localhost:3000';
      process.env.NEXTAUTH_URL = 'http://localhost:3000';
      delete process.env.NEXTAUTH_SECRET;
      expect(validateEnv).toThrow(EnvironmentError);
    });

    it('should return config if all required variables are present', () => {
      process.env.NODE_ENV = 'production';
      process.env.NEXT_PUBLIC_API_BASE_URL = 'http://localhost:3000';
      process.env.NEXTAUTH_URL = 'http://localhost:3000';
      process.env.NEXTAUTH_SECRET = 'secret';
      const config = validateEnv();
      expect(config.apiBaseUrl).toBe('http://localhost:3000');
      expect(config.nodeEnv).toBe('production');
    });
  });

  describe('ENV', () => {
    it('should have correct API_BASE_URL', () => {
      process.env.NEXT_PUBLIC_API_BASE_URL = 'http://localhost:3000';
      expect(ENV.API_BASE_URL).toBe('http://localhost:3000');
    });

    it('should have correct NODE_ENV', () => {
      process.env.NODE_ENV = 'production';
      expect(ENV.NODE_ENV).toBe('production');
    });

    it('should have correct IS_PRODUCTION', () => {
      process.env.NODE_ENV = 'production';
      expect(ENV.IS_PRODUCTION).toBe(true);
    });

    it('should have correct IS_DEVELOPMENT', () => {
      process.env.NODE_ENV = 'development';
      expect(ENV.IS_DEVELOPMENT).toBe(true);
    });

    it('should have correct IS_TEST', () => {
      process.env.NODE_ENV = 'test';
      expect(ENV.IS_TEST).toBe(true);
    });
  });

  describe('SERVER_ENV', () => {
    it('should throw error when accessed on client', () => {
      process.env.NEXTAUTH_URL = 'http://localhost:3000';
      process.env.NEXTAUTH_SECRET = 'secret';
      expect(() => SERVER_ENV.NEXTAUTH_URL).toThrow('NEXTAUTH_URL is server-side only');
    });

    it('should return value when accessed on server', () => {
      process.env.NEXTAUTH_URL = 'http://localhost:3000';
      process.env.NEXTAUTH_SECRET = 'secret';
      // Mock server environment
      const originalWindow = global.window;
      delete (global as any).window;
      expect(SERVER_ENV.NEXTAUTH_URL).toBe('http://localhost:3000');
      expect(SERVER_ENV.NEXTAUTH_SECRET).toBe('secret');
      global.window = originalWindow;
    });
  });
});
