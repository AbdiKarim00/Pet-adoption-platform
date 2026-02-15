import { Pool } from 'pg';
import {
  FosterProfile,
  CreateFosterProfileDTO,
  UpdateFosterProfileDTO,
  FosterSearchCriteria,
  FosterProfileWithHistory,
} from '../types/foster';
import { NotFoundError } from '../utils/errors';

export class FosterModel {
  constructor(private pool: Pool) { }

  async create(data: CreateFosterProfileDTO): Promise<FosterProfile> {
    const query = `
      INSERT INTO foster_profiles (
        user_id, phone, address, housing_type, has_yard, other_pets,
        availability, preferred_species, preferred_size, experience
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const values = [
      data.user_id,
      data.phone,
      data.address,
      data.housing_type,
      data.has_yard,
      data.other_pets || null,
      data.availability,
      data.preferred_species || null,
      data.preferred_size || null,
      data.experience || null,
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<FosterProfile | null> {
    const query = 'SELECT * FROM foster_profiles WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async findByUserId(userId: string): Promise<FosterProfile | null> {
    const query = 'SELECT * FROM foster_profiles WHERE user_id = $1';
    const result = await this.pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  async update(id: string, data: UpdateFosterProfileDTO): Promise<FosterProfile> {
    const foster = await this.findById(id);
    if (!foster) {
      throw new NotFoundError('Foster profile not found');
    }

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (data.phone !== undefined) {
      updates.push(`phone = $${paramCount++}`);
      values.push(data.phone);
    }
    if (data.address !== undefined) {
      updates.push(`address = $${paramCount++}`);
      values.push(data.address);
    }
    if (data.housing_type !== undefined) {
      updates.push(`housing_type = $${paramCount++}`);
      values.push(data.housing_type);
    }
    if (data.has_yard !== undefined) {
      updates.push(`has_yard = $${paramCount++}`);
      values.push(data.has_yard);
    }
    if (data.other_pets !== undefined) {
      updates.push(`other_pets = $${paramCount++}`);
      values.push(data.other_pets);
    }
    if (data.availability !== undefined) {
      updates.push(`availability = $${paramCount++}`);
      values.push(data.availability);
    }
    if (data.preferred_species !== undefined) {
      updates.push(`preferred_species = $${paramCount++}`);
      values.push(data.preferred_species);
    }
    if (data.preferred_size !== undefined) {
      updates.push(`preferred_size = $${paramCount++}`);
      values.push(data.preferred_size);
    }
    if (data.experience !== undefined) {
      updates.push(`experience = $${paramCount++}`);
      values.push(data.experience);
    }

    if (updates.length === 0) {
      return foster;
    }

    values.push(id);
    const query = `
      UPDATE foster_profiles
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async search(criteria: FosterSearchCriteria): Promise<FosterProfile[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (criteria.location) {
      conditions.push(`address ILIKE $${paramCount++}`);
      values.push(`%${criteria.location}%`);
    }

    if (criteria.availability) {
      conditions.push(`availability = $${paramCount++}`);
      values.push(criteria.availability);
    }

    if (criteria.preferred_species) {
      conditions.push(`(preferred_species = $${paramCount++} OR preferred_species = 'both')`);
      values.push(criteria.preferred_species);
    }

    if (criteria.preferred_size) {
      conditions.push(`(preferred_size = $${paramCount++} OR preferred_size = 'any')`);
      values.push(criteria.preferred_size);
    }

    if (criteria.has_yard !== undefined) {
      conditions.push(`has_yard = $${paramCount++}`);
      values.push(criteria.has_yard);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `
      SELECT * FROM foster_profiles
      ${whereClause}
      ORDER BY created_at DESC
    `;

    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findWithHistory(id: string): Promise<FosterProfileWithHistory | null> {
    const query = `
      SELECT 
        fp.*,
        COUNT(p.id) as total_placements,
        COUNT(CASE WHEN p.status = 'active' THEN 1 END) as active_placements,
        COUNT(CASE WHEN p.status = 'completed' THEN 1 END) as completed_placements,
        COALESCE(
          SUM(
            CASE 
              WHEN p.status = 'completed' AND p.actual_end_date IS NOT NULL 
              THEN p.actual_end_date - p.start_date
              WHEN p.status = 'active' 
              THEN CURRENT_DATE - p.start_date
              ELSE 0
            END
          ), 
          0
        ) as total_days_fostered
      FROM foster_profiles fp
      LEFT JOIN placements p ON fp.id = p.foster_id
      WHERE fp.id = $1
      GROUP BY fp.id
    `;

    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM foster_profiles WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }
}
