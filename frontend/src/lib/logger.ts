/**
 * Centralized Logging Utility
 * 
 * Replaces console.log/error/warn with structured logging
 * Only logs in development, sends to monitoring service in production
 */

import { ENV } from './env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: LogContext;
  error?: Error;
}

class Logger {
  private isDevelopment = ENV.IS_DEVELOPMENT;
  private isTest = ENV.IS_TEST;

  /**
   * Format log entry for output
   */
  private formatLog(entry: LogEntry): string {
    const { level, message, timestamp, context, error } = entry;
    let output = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    
    if (context && Object.keys(context).length > 0) {
      output += `\nContext: ${JSON.stringify(context, null, 2)}`;
    }
    
    if (error) {
      output += `\nError: ${error.message}`;
      if (error.stack) {
        output += `\nStack: ${error.stack}`;
      }
    }
    
    return output;
  }

  /**
   * Send log to monitoring service (production only)
   */
  private sendToMonitoring(entry: LogEntry): void {
    // In production, send to Sentry or other monitoring service
    // For now, we'll just prepare the structure
    if (ENV.IS_PRODUCTION && typeof window !== 'undefined') {
      // TODO: Integrate with Sentry
      // Sentry.captureMessage(entry.message, {
      //   level: entry.level,
      //   extra: entry.context,
      // });
    }
  }

  /**
   * Core logging method
   */
  private log(level: LogLevel, message: string, context?: LogContext, error?: Error): void {
    // Don't log in test environment unless it's an error
    if (this.isTest && level !== 'error') {
      return;
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    };

    // In development, log to console
    if (this.isDevelopment) {
      const formatted = this.formatLog(entry);
      switch (level) {
        case 'debug':
        case 'info':
          console.log(formatted);
          break;
        case 'warn':
          console.warn(formatted);
          break;
        case 'error':
          console.error(formatted);
          break;
      }
    }

    // In production, send to monitoring service
    if (ENV.IS_PRODUCTION) {
      this.sendToMonitoring(entry);
    }
  }

  /**
   * Debug level logging (development only)
   */
  debug(message: string, context?: LogContext): void {
    this.log('debug', message, context);
  }

  /**
   * Info level logging
   */
  info(message: string, context?: LogContext): void {
    this.log('info', message, context);
  }

  /**
   * Warning level logging
   */
  warn(message: string, context?: LogContext): void {
    this.log('warn', message, context);
  }

  /**
   * Error level logging
   */
  error(message: string, error?: Error, context?: LogContext): void {
    this.log('error', message, context, error);
  }

  /**
   * Log API errors with structured data
   */
  apiError(endpoint: string, error: Error, context?: LogContext): void {
    this.error(
      `API Error: ${endpoint}`,
      error,
      {
        endpoint,
        ...context,
      }
    );
  }

  /**
   * Log authentication errors
   */
  authError(message: string, error?: Error, context?: LogContext): void {
    this.error(
      `Auth Error: ${message}`,
      error,
      {
        type: 'authentication',
        ...context,
      }
    );
  }

  /**
   * Log validation errors
   */
  validationError(field: string, message: string, context?: LogContext): void {
    this.warn(
      `Validation Error: ${field} - ${message}`,
      {
        field,
        type: 'validation',
        ...context,
      }
    );
  }
}

// Export singleton instance
export const logger = new Logger();

// Export for testing
export { Logger };
