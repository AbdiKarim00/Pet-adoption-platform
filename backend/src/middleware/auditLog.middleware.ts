import { Request, Response, NextFunction } from 'express';
import { AuditLogModel } from '../models/auditLog.model';
import { CreateAuditLogDTO } from '../types/auditLog';

/**
 * Middleware to log admin actions
 */
export class AuditLogMiddleware {
  /**
   * Log admin action after successful request
   */
  static logAction(action: string, entityType?: string) {
    return async (req: Request, res: Response, next: NextFunction) => {
      // Store original send function
      const originalSend = res.send;

      // Override send function to log after successful response
      res.send = function (data: any): Response {
        // Only log if response is successful (2xx status code)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // Get admin ID from authenticated user
          const adminId = (req as any).user?.userId;

          if (adminId) {
            // Extract entity ID from request params or body
            const entityId = req.params.id || req.body.id || req.body.entity_id;

            // Get IP address
            const ipAddress =
              (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
              req.socket.remoteAddress ||
              undefined;

            // Create audit log entry
            const logData: CreateAuditLogDTO = {
              admin_id: adminId,
              action,
              entity_type: entityType,
              entity_id: entityId,
              details: {
                method: req.method,
                path: req.path,
                params: req.params,
                body: sanitizeBody(req.body),
                query: req.query,
              },
              ip_address: ipAddress,
            };

            // Log asynchronously without blocking response
            AuditLogModel.create(logData).catch((error) => {
              console.error('Failed to create audit log:', error);
            });
          }
        }

        // Call original send function
        return originalSend.call(this, data);
      };

      next();
    };
  }

  /**
   * Get audit logs for admin dashboard
   */
  static async getAuditLogs(req: Request, res: Response): Promise<void> {
    try {
      const { admin_id, action, entity_type, start_date, end_date, limit, offset } = req.query;

      const filters: any = {};

      if (admin_id) filters.admin_id = admin_id as string;
      if (action) filters.action = action as string;
      if (entity_type) filters.entity_type = entity_type as string;
      if (start_date) filters.start_date = new Date(start_date as string);
      if (end_date) filters.end_date = new Date(end_date as string);
      if (limit) filters.limit = parseInt(limit as string);
      if (offset) filters.offset = parseInt(offset as string);

      const logs = await AuditLogModel.findAll(filters);

      res.status(200).json({
        message: 'Audit logs retrieved successfully',
        logs,
        count: logs.length,
      });
    } catch (error: any) {
      console.error('Get audit logs error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve audit logs',
        },
      });
    }
  }
}

/**
 * Sanitize request body to remove sensitive information
 */
function sanitizeBody(body: any): any {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const sanitized = { ...body };

  // Remove sensitive fields
  const sensitiveFields = ['password', 'password_hash', 'token', 'secret', 'api_key'];

  for (const field of sensitiveFields) {
    if (field in sanitized) {
      sanitized[field] = '[REDACTED]';
    }
  }

  return sanitized;
}
