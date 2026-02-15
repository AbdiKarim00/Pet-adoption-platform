import logger from './src/utils/logger';

// Test different log levels
logger.info('Testing info level', {
  test: 'info',
  timestamp: new Date().toISOString(),
});

logger.warn('Testing warn level', {
  test: 'warn',
  potentialIssue: 'This is a warning',
});

logger.error('Testing error level', {
  test: 'error',
  error: 'This is an error message',
  stack: 'Error stack trace here',
});

logger.debug('Testing debug level', {
  test: 'debug',
  details: 'Detailed debugging information',
});

// Test sensitive data sanitization
logger.info('Testing sanitization', {
  username: 'testuser',
  password: 'should-be-redacted',
  token: 'secret-token-123',
  api_key: 'api-key-456',
  email: 'test@example.com',
});

console.log('\n✅ Logging test complete! Check logs/ directory for output files.');
