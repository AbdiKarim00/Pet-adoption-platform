import { logger } from '../logger';
import { ENV } from '../env';

describe('Logger', () => {
  const originalConsole = { ...console };

  beforeEach(() => {
    console.log = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();
    ENV.IS_DEVELOPMENT = true;
    ENV.IS_TEST = false;
  });

  afterEach(() => {
    console.log = originalConsole.log;
    console.warn = originalConsole.warn;
    console.error = originalConsole.error;
  });

  describe('debug', () => {
    it('should log debug message in development', () => {
      logger.debug('Debug message', { key: 'value' });
      expect(console.log).toHaveBeenCalled();
    });

    it('should not log debug message in test', () => {
      ENV.IS_TEST = true;
      logger.debug('Debug message');
      expect(console.log).not.toHaveBeenCalled();
    });
  });

  describe('info', () => {
    it('should log info message', () => {
      logger.info('Info message', { key: 'value' });
      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('warn', () => {
    it('should log warning message', () => {
      logger.warn('Warning message', { key: 'value' });
      expect(console.warn).toHaveBeenCalled();
    });
  });

  describe('error', () => {
    it('should log error message', () => {
      const error = new Error('Test error');
      logger.error('Error message', error, { key: 'value' });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('apiError', () => {
    it('should log API error with endpoint', () => {
      const error = new Error('API error');
      logger.apiError('/api/test', error, { method: 'GET' });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('authError', () => {
    it('should log auth error', () => {
      logger.authError('Session expired');
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('validationError', () => {
    it('should log validation error', () => {
      logger.validationError('email', 'Invalid email');
      expect(console.warn).toHaveBeenCalled();
    });
  });
});
