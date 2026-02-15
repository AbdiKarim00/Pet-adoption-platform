import { db } from '../database/connection';
import {
  HealthRecord,
  CreateHealthRecordDTO,
  HealthDocument,
  HealthRecordWithDocuments,
  VaccinationStatus,
  HealthSummary,
  HealthRecordType,
} from '../types/healthRecord';
import { DatabaseError, ValidationError } from '../utils/errors';


interface HealthRecordRow {
  id: string;
  listing_id: string;
  record_date: Date;
  record_type: string;
  description: string;
  veterinary_clinic: string | null;
  veterinarian_name: string | null;
  created_at: Date;
  updated_at: Date;
}

interface HealthDocumentRow {
  id: string;
  health_record_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_at: Date;
}

export class HealthRecordModel {
  /**
   * Create a new health record with optional documents
   */
  static async create(recordData: CreateHealthRecordDTO): Promise<HealthRecord> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Validate record_date
      const recordDate = typeof recordData.record_date === 'string'
        ? new Date(recordData.record_date)
        : recordData.record_date;

      if (isNaN(recordDate.getTime())) {
        throw new ValidationError('Invalid record date');
      }

      // Create health record
      const recordQuery = `
        INSERT INTO health_records (
          listing_id, record_date, record_type, description,
          veterinary_clinic, veterinarian_name
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, listing_id, record_date, record_type, description,
                  veterinary_clinic, veterinarian_name, created_at, updated_at
      `;

      const recordResult = await client.query(recordQuery, [
        recordData.listing_id,
        recordDate,
        recordData.record_type,
        recordData.description,
        recordData.veterinary_clinic || null,
        recordData.veterinarian_name || null,
      ]);

      const record = recordResult.rows[0];

      // Store document metadata if documents are provided
      if (recordData.documents && recordData.documents.length > 0) {
        const documentQuery = `
          INSERT INTO health_documents (health_record_id, file_name, file_path, file_type, file_size)
          VALUES ($1, $2, $3, $4, $5)
        `;

        for (const document of recordData.documents) {
          await client.query(documentQuery, [
            record.id,
            document.originalname,
            document.path,
            document.mimetype,
            document.size,
          ]);
        }
      }

      await client.query('COMMIT');

      return this.mapToHealthRecord(record);
    } catch (error) {
      await client.query('ROLLBACK');

      if (error instanceof ValidationError) {
        throw error;
      }

      if ((error as any).code === '23503') {
        // Foreign key violation
        throw new ValidationError('Pet listing not found');
      }

      console.error('Failed to create health record:', error as any);
      throw new DatabaseError('Failed to create health record');
    } finally {
      client.release();
    }
  }

  /**
   * Find health record by ID
   */
  static async findById(id: string): Promise<HealthRecord | null> {
    try {
      const query = `
        SELECT id, listing_id, record_date, record_type, description,
               veterinary_clinic, veterinarian_name, created_at, updated_at
        FROM health_records
        WHERE id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToHealthRecord(result.rows[0]);
    } catch (error) {
      console.error('Failed to find health record by ID:', error as any);
      throw new DatabaseError('Failed to find health record');
    }
  }

  /**
   * Get health records for a listing in chronological order (most recent first)
   */
  static async getByListing(listingId: string): Promise<HealthRecord[]> {
    try {
      const query = `
        SELECT id, listing_id, record_date, record_type, description,
               veterinary_clinic, veterinarian_name, created_at, updated_at
        FROM health_records
        WHERE listing_id = $1
        ORDER BY record_date DESC, created_at DESC
      `;

      const result = await db.query(query, [listingId]);

      return result.rows.map((row: HealthRecordRow) => this.mapToHealthRecord(row));
    } catch (error) {
      console.error('Failed to get health records by listing:', error as any);
      throw new DatabaseError('Failed to get health records');
    }
  }

  /**
   * Get health record with documents
   */
  static async getWithDocuments(id: string): Promise<HealthRecordWithDocuments | null> {
    try {
      const record = await this.findById(id);

      if (!record) {
        return null;
      }

      const documents = await this.getDocuments(id);

      return {
        ...record,
        documents,
      };
    } catch (error) {
      console.error('Failed to get health record with documents:', error as any);
      throw new DatabaseError('Failed to get health record with documents');
    }
  }

  /**
   * Get documents for a health record
   */
  static async getDocuments(healthRecordId: string): Promise<HealthDocument[]> {
    try {
      const query = `
        SELECT id, health_record_id, file_name, file_path, file_type, file_size, uploaded_at
        FROM health_documents
        WHERE health_record_id = $1
        ORDER BY uploaded_at ASC
      `;

      const result = await db.query(query, [healthRecordId]);

      return result.rows.map((row: HealthDocumentRow) => this.mapToHealthDocument(row));
    } catch (error) {
      console.error('Failed to get health documents:', error as any);
      throw new DatabaseError('Failed to get health documents');
    }
  }

  /**
   * Calculate vaccination status for a listing
   * A pet is considered fully vaccinated if it has at least one vaccination record
   * In a real system, this would check for specific required vaccinations
   */
  static async calculateVaccinationStatus(listingId: string): Promise<VaccinationStatus> {
    try {
      const query = `
        SELECT id, listing_id, record_date, record_type, description,
               veterinary_clinic, veterinarian_name, created_at, updated_at
        FROM health_records
        WHERE listing_id = $1 AND record_type = 'vaccination'
        ORDER BY record_date DESC
      `;

      const result = await db.query(query, [listingId]);

      const vaccinationRecords = result.rows.map((row: HealthRecordRow) => this.mapToHealthRecord(row));

      // Simplified logic: pet is fully vaccinated if it has at least one vaccination record
      // In a real system, this would check for specific required vaccinations (rabies, distemper, etc.)
      const isFullyVaccinated = vaccinationRecords.length > 0;

      return {
        is_fully_vaccinated: isFullyVaccinated,
        vaccination_records: vaccinationRecords,
        missing_vaccinations: isFullyVaccinated ? undefined : ['Vaccination records not found'],
      };
    } catch (error) {
      console.error('Failed to calculate vaccination status:', error as any);
      throw new DatabaseError('Failed to calculate vaccination status');
    }
  }

  /**
   * Get health summary for a listing
   * Includes vaccination status and recent medical history
   */
  static async getHealthSummary(listingId: string): Promise<HealthSummary> {
    try {
      // Get vaccination status
      const vaccinationStatus = await this.calculateVaccinationStatus(listingId);

      // Get recent records (last 5)
      const recentQuery = `
        SELECT id, listing_id, record_date, record_type, description,
               veterinary_clinic, veterinarian_name, created_at, updated_at
        FROM health_records
        WHERE listing_id = $1
        ORDER BY record_date DESC, created_at DESC
        LIMIT 5
      `;

      const recentResult = await db.query(recentQuery, [listingId]);
      const recentRecords = recentResult.rows.map((row: HealthRecordRow) => this.mapToHealthRecord(row));

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM health_records
        WHERE listing_id = $1
      `;

      const countResult = await db.query(countQuery, [listingId]);
      const totalRecords = parseInt(countResult.rows[0].total, 10);

      return {
        vaccination_status: vaccinationStatus,
        recent_records: recentRecords,
        total_records: totalRecords,
      };
    } catch (error) {
      console.error('Failed to get health summary:', error as any);
      throw new DatabaseError('Failed to get health summary');
    }
  }

  /**
   * Map database row to HealthRecord interface
   */
  private static mapToHealthRecord(row: HealthRecordRow): HealthRecord {
    return {
      id: row.id,
      listing_id: row.listing_id,
      record_date: row.record_date,
      record_type: row.record_type as HealthRecordType,
      description: row.description,
      veterinary_clinic: row.veterinary_clinic || undefined,
      veterinarian_name: row.veterinarian_name || undefined,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Map database row to HealthDocument interface
   */
  private static mapToHealthDocument(row: HealthDocumentRow): HealthDocument {
    return {
      id: row.id,
      health_record_id: row.health_record_id,
      file_name: row.file_name,
      file_path: row.file_path || '',
      file_type: row.file_type || '',
      file_size: row.file_size,
      uploaded_at: row.uploaded_at,
    };
  }
}
