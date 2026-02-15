import { db } from '../database/connection';
import { AuditLog, CreateAuditLogDTO } from '../types/auditLog';
import { DatabaseError } from '../utils/errors';


interface AuditLogRow {
  id: string;
  admin_id: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  created_at: Date;
}

export class AuditLogModel {
  /**
   * Create a new audit log entry
   */
  static async create(logData: CreateAuditLogDTO): Promise<AuditLog> {
    try {
      const query = `
        INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, details, ip_address)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, admin_id, action, entity_type, entity_id, details, ip_address, created_at
      `;

      const result = await db.query(query, [
        logData.admin_id,
        logData.action,
        logData.entity_type || null,
        logData.entity_id || null,
        logData.details ? JSON.stringify(logData.details) : null,
        logData.ip_address || null,
      ]);

      return this.mapToAuditLog(result.rows[0]);
    } catch (error) {
      console.error('Failed to create audit log:', error);
      throw new DatabaseError('Failed to create audit log');
    }
  }

  /**
   * Get audit logs with optional filters
   */
  static async findAll(filters?: {
    admin_id?: string;
    action?: string;
    entity_type?: string;
    start_date?: Date;
    end_date?: Date;
    limit?: number;
    offset?: number;
  }): Promise<AuditLog[]> {
    try {
      const conditions: string[] = [];
      const values: unknown[] = [];
      let paramCount = 1;

      if (filters?.admin_id) {
        conditions.push(`admin_id = $${paramCount++}`);
        values.push(filters.admin_id);
      }

      if (filters?.action) {
        conditions.push(`action = $${paramCount++}`);
        values.push(filters.action);
      }

      if (filters?.entity_type) {
        conditions.push(`entity_type = $${paramCount++}`);
        values.push(filters.entity_type);
      }

      if (filters?.start_date) {
        conditions.push(`created_at >= $${paramCount++}`);
        values.push(filters.start_date);
      }

      if (filters?.end_date) {
        conditions.push(`created_at <= $${paramCount++}`);
        values.push(filters.end_date);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const limit = filters?.limit || 100;
      const offset = filters?.offset || 0;

      const query = `
        SELECT id, admin_id, action, entity_type, entity_id, details, ip_address, created_at
        FROM audit_logs
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${paramCount++} OFFSET $${paramCount}
      `;

      values.push(limit, offset);

      const result = await db.query(query, values);

      return result.rows.map((row: AuditLogRow) => this.mapToAuditLog(row));
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
      throw new DatabaseError('Failed to fetch audit logs');
    }
  }

  /**
   * Get audit logs for a specific entity
   */
  static async findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    try {
      const query = `
        SELECT id, admin_id, action, entity_type, entity_id, details, ip_address, created_at
        FROM audit_logs
        WHERE entity_type = $1 AND entity_id = $2
        ORDER BY created_at DESC
      `;

      const result = await db.query(query, [entityType, entityId]);

      return result.rows.map((row: AuditLogRow) => this.mapToAuditLog(row));
    } catch (error) {
      console.error('Failed to fetch audit logs by entity:', error);
      throw new DatabaseError('Failed to fetch audit logs by entity');
    }
  }

  /**
   * Map database row to AuditLog interface
   */
  private static mapToAuditLog(row: AuditLogRow): AuditLog {
    return {
      id: row.id,
      admin_id: row.admin_id,
      action: row.action,
      entity_type: row.entity_type,
      entity_id: row.entity_id,
      details: row.details,
      ip_address: row.ip_address,
      created_at: row.created_at,
    };
  }
}
