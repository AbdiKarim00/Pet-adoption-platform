import { Pool } from 'pg';
import {
  Placement,
  CreatePlacementDTO,
  UpdatePlacementDTO,
  PlacementWithDetails,
} from '../types/foster';
import { PlacementStatus } from '../types/index';
import { NotFoundError } from '../utils/errors';

export class PlacementModel {
  constructor(private pool: Pool) {}

  async create(data: CreatePlacementDTO): Promise<Placement> {
    const query = `
      INSERT INTO placements (
        listing_id, foster_id, start_date, expected_end_date, notes, status
      )
      VALUES ($1, $2, $3, $4, $5, 'active')
      RETURNING *
    `;

    const values = [
      data.listing_id,
      data.foster_id,
      data.start_date,
      data.expected_end_date || null,
      data.notes || null,
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<Placement | null> {
    const query = 'SELECT * FROM placements WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async findByListingId(listingId: string): Promise<Placement[]> {
    const query = `
      SELECT * FROM placements 
      WHERE listing_id = $1 
      ORDER BY start_date DESC
    `;
    const result = await this.pool.query(query, [listingId]);
    return result.rows;
  }

  async findByFosterId(fosterId: string): Promise<Placement[]> {
    const query = `
      SELECT * FROM placements 
      WHERE foster_id = $1 
      ORDER BY start_date DESC
    `;
    const result = await this.pool.query(query, [fosterId]);
    return result.rows;
  }

  async findActivePlacementByListingId(listingId: string): Promise<Placement | null> {
    const query = `
      SELECT * FROM placements 
      WHERE listing_id = $1 AND status = 'active'
      ORDER BY start_date DESC
      LIMIT 1
    `;
    const result = await this.pool.query(query, [listingId]);
    return result.rows[0] || null;
  }

  async findActivePlacementsByFosterId(fosterId: string): Promise<Placement[]> {
    const query = `
      SELECT * FROM placements 
      WHERE foster_id = $1 AND status = 'active'
      ORDER BY start_date DESC
    `;
    const result = await this.pool.query(query, [fosterId]);
    return result.rows;
  }

  async update(id: string, data: UpdatePlacementDTO): Promise<Placement> {
    const placement = await this.findById(id);
    if (!placement) {
      throw new NotFoundError('Placement not found');
    }

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.expected_end_date !== undefined) {
      updates.push(`expected_end_date = $${paramCount++}`);
      values.push(data.expected_end_date);
    }
    if (data.actual_end_date !== undefined) {
      updates.push(`actual_end_date = $${paramCount++}`);
      values.push(data.actual_end_date);
    }
    if (data.status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(data.status);
    }
    if (data.notes !== undefined) {
      updates.push(`notes = $${paramCount++}`);
      values.push(data.notes);
    }

    if (updates.length === 0) {
      return placement;
    }

    values.push(id);
    const query = `
      UPDATE placements
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async completePlacement(id: string, actualEndDate: Date): Promise<Placement> {
    const query = `
      UPDATE placements
      SET status = $1, actual_end_date = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `;

    const values = [PlacementStatus.COMPLETED, actualEndDate, id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new NotFoundError('Placement not found');
    }

    return result.rows[0];
  }

  async cancelPlacement(id: string): Promise<Placement> {
    const query = `
      UPDATE placements
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const values = [PlacementStatus.CANCELLED, id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new NotFoundError('Placement not found');
    }

    return result.rows[0];
  }

  async findWithDetails(id: string): Promise<PlacementWithDetails | null> {
    const query = `
      SELECT 
        p.*,
        u.name as foster_name,
        fp.phone as foster_phone,
        fp.address as foster_address,
        pl.name as pet_name,
        pl.species as pet_species,
        op.organization_name
      FROM placements p
      JOIN foster_profiles fp ON p.foster_id = fp.id
      JOIN users u ON fp.user_id = u.id
      JOIN pet_listings pl ON p.listing_id = pl.id
      JOIN organization_profiles op ON pl.organization_id = op.id
      WHERE p.id = $1
    `;

    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async findAllWithDetails(): Promise<PlacementWithDetails[]> {
    const query = `
      SELECT 
        p.*,
        u.name as foster_name,
        fp.phone as foster_phone,
        fp.address as foster_address,
        pl.name as pet_name,
        pl.species as pet_species,
        op.organization_name
      FROM placements p
      JOIN foster_profiles fp ON p.foster_id = fp.id
      JOIN users u ON fp.user_id = u.id
      JOIN pet_listings pl ON p.listing_id = pl.id
      JOIN organization_profiles op ON pl.organization_id = op.id
      ORDER BY p.start_date DESC
    `;

    const result = await this.pool.query(query);
    return result.rows;
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM placements WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }
}
