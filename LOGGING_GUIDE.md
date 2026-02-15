# PawsConnect Kenya - Logging Guide

## Quick Start

### Import the Logger

```typescript
import logger from '../utils/logger';
```

### Basic Usage

```typescript
// Info level - general information
logger.info('User logged in', {
  userId: user.id,
  email: user.email,
});

// Error level - errors and exceptions
logger.error('Database query failed', {
  error: error.message,
  operation: 'findById',
  userId: id,
});

// Warning level - potential issues
logger.warn('Rate limit approaching', {
  userId: user.id,
  requestCount: count,
});

// Debug level - detailed debugging info (dev only)
logger.debug('Processing request', {
  requestId: req.requestId,
  payload: req.body,
});

// HTTP level - HTTP requests (handled by Morgan)
// No manual logging needed
```

## Log Levels

| Level | When to Use | Example |
|-------|-------------|---------|
| `error` | Errors, exceptions, failures | Database errors, API failures |
| `warn` | Warnings, potential issues | Deprecated features, rate limits |
| `info` | General information | User actions, system events |
| `http` | HTTP requests | Handled automatically by Morgan |
| `debug` | Detailed debugging | Request payloads, internal state |

## Best Practices

### 1. Always Include Context

```typescript
// ❌ BAD
logger.error('Error occurred');

// ✅ GOOD
logger.error('Failed to create user', {
  error: error.message,
  email: userData.email,
  requestId: req.requestId,
});
```

### 2. Use Structured Logging

```typescript
// ❌ BAD
logger.info(`User ${userId} logged in from ${ip}`);

// ✅ GOOD
logger.info('User logged in', {
  userId,
  ip,
  timestamp: new Date().toISOString(),
});
```

### 3. Include Request Context

```typescript
logger.error('Operation failed', {
  requestId: req.requestId,  // Always include
  userId: req.user?.userId,  // If available
  path: req.path,
  method: req.method,
  error: error.message,
});
```

### 4. Don't Log Sensitive Data

The logger automatically redacts these fields:
- `password`
- `token`
- `authorization`
- `cookie`
- `api_key`
- `secret`
- `passwordHash`
- `password_hash`

But still be careful:
```typescript
// ❌ BAD
logger.info('User data', { user: fullUserObject });

// ✅ GOOD
logger.info('User created', {
  userId: user.id,
  email: user.email,
  role: user.role,
});
```

## Replacing Console Statements

### Pattern 1: Simple Console.log

```typescript
// BEFORE
console.log('Server started on port 3000');

// AFTER
logger.info('Server started', {
  port: 3000,
  environment: config.env,
});
```

### Pattern 2: Console.error with Error Object

```typescript
// BEFORE
console.error('Database error:', error);

// AFTER
logger.error('Database operation failed', {
  error: error.message,
  stack: error.stack,
  operation: 'insert',
  table: 'users',
});
```

### Pattern 3: Console in Catch Blocks

```typescript
// BEFORE
try {
  await someOperation();
} catch (error) {
  console.error('Operation failed:', error);
  throw error;
}

// AFTER
try {
  await someOperation();
} catch (error: any) {
  logger.error('Operation failed', {
    error: error.message,
    stack: error.stack,
    context: 'someOperation',
  });
  throw error;
}
```

### Pattern 4: Debug Logging

```typescript
// BEFORE
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', data);
}

// AFTER
logger.debug('Debug information', {
  data,
  context: 'specificOperation',
});
```

## Request Context

Every request automatically gets:
- **Request ID**: Unique identifier for tracing
- **Timing**: Start time and duration
- **User Context**: User ID if authenticated

Access in your code:
```typescript
const requestId = req.requestId;
const userId = req.user?.userId;
```

## Log Files

### Location
```
backend/logs/
├── error-2026-02-13.log      # Errors only
├── combined-2026-02-13.log   # All logs
├── error-2026-02-12.log
└── combined-2026-02-12.log
```

### Rotation
- New file created daily
- Files kept for 14 days
- Maximum file size: 20MB
- Automatic cleanup

### Format
```json
{
  "timestamp": "2026-02-13 10:30:45:123",
  "level": "error",
  "message": "Database query failed",
  "error": "Connection timeout",
  "operation": "findById",
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "requestId": "987f6543-e21c-34d5-b678-426614174111"
}
```

## HTTP Request Logging

Automatically logged by Morgan:
```
GET /api/users/profile 200 1234 - 45.123 ms
```

Format: `METHOD URL STATUS SIZE - RESPONSE_TIME`

## Examples by Use Case

### User Authentication

```typescript
// Login success
logger.info('User logged in', {
  userId: user.id,
  email: user.email,
  ip: req.ip,
  requestId: req.requestId,
});

// Login failure
logger.warn('Login attempt failed', {
  email: req.body.email,
  reason: 'Invalid password',
  ip: req.ip,
  requestId: req.requestId,
});
```

### Database Operations

```typescript
// Query success
logger.debug('Database query executed', {
  operation: 'SELECT',
  table: 'users',
  duration: '23ms',
  rowCount: 1,
});

// Query failure
logger.error('Database query failed', {
  error: error.message,
  query: 'SELECT * FROM users WHERE id = $1',
  params: [userId],
  requestId: req.requestId,
});
```

### API Calls

```typescript
// External API call
logger.info('External API called', {
  service: 'M-Pesa',
  endpoint: '/stkpush',
  requestId: req.requestId,
});

// API error
logger.error('External API failed', {
  service: 'M-Pesa',
  error: error.message,
  statusCode: error.response?.status,
  requestId: req.requestId,
});
```

### File Operations

```typescript
// File upload
logger.info('File uploaded', {
  filename: file.originalname,
  size: file.size,
  mimetype: file.mimetype,
  userId: req.user?.userId,
  requestId: req.requestId,
});

// File validation failure
logger.warn('File validation failed', {
  filename: file.originalname,
  reason: 'Invalid file type',
  userId: req.user?.userId,
  requestId: req.requestId,
});
```

## Searching Logs

### Using grep

```bash
# Find all errors
grep '"level":"error"' logs/combined-2026-02-13.log

# Find logs for specific user
grep '"userId":"123e4567"' logs/combined-2026-02-13.log

# Find logs for specific request
grep '"requestId":"987f6543"' logs/combined-2026-02-13.log

# Find database errors
grep '"operation":"database"' logs/error-2026-02-13.log
```

### Using jq (JSON processor)

```bash
# Pretty print logs
cat logs/combined-2026-02-13.log | jq '.'

# Filter by level
cat logs/combined-2026-02-13.log | jq 'select(.level=="error")'

# Filter by user
cat logs/combined-2026-02-13.log | jq 'select(.userId=="123e4567")'

# Get error messages only
cat logs/error-2026-02-13.log | jq '.message'
```

## Production Considerations

### Log Aggregation

In production, send logs to a centralized system:
- **ELK Stack** (Elasticsearch, Logstash, Kibana)
- **AWS CloudWatch Logs**
- **Datadog**
- **Splunk**

### Monitoring

Set up alerts for:
- High error rates
- Specific error patterns
- Performance degradation
- Security events

### Performance

- Logs are written asynchronously
- No blocking of request processing
- Automatic log rotation prevents disk issues

## Troubleshooting

### Logs not appearing?

1. Check log directory exists: `ls -la backend/logs/`
2. Check file permissions
3. Check log level: `logger.level` should be appropriate
4. Check NODE_ENV setting

### Too many logs?

1. Increase log level in production: `logger.level = 'info'`
2. Remove debug statements
3. Adjust log rotation settings

### Can't find specific logs?

1. Use request ID to trace across logs
2. Include more context in log messages
3. Use structured logging consistently

## Migration Checklist

When replacing console statements:

- [ ] Import logger at top of file
- [ ] Replace console.log with logger.info
- [ ] Replace console.error with logger.error
- [ ] Replace console.warn with logger.warn
- [ ] Add context objects with relevant data
- [ ] Include request ID if available
- [ ] Include user ID if available
- [ ] Test compilation
- [ ] Verify logs appear correctly

---

**Questions?** Check the Winston documentation: https://github.com/winstonjs/winston
