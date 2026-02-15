import { db } from '../database/connection';
import {
  PetListing,
  CreatePetListingDTO,
  UpdatePetListingDTO,
  Photo,
  ListingHistory,
  PetGender,
  ListingStatus,
  SearchFilters,
  PetListingWithOrganization,
} from '../types/petListing';
import { PetSpecies, PetSize } from '../types/foster';
import { DatabaseError, ValidationError } from '../utils/errors';

interface PetListingRow {
  id: string;
  organization_id: string;
  name: string;
  species: string;
  breed?: string;
  age_years?: number;
  age_months?: number;
  size?: string;
  gender?: string;
  description: string;
  location: string;
  county_id?: number;
  sub_county_id?: number;
  status: string;
  is_featured: boolean;
  featured_until?: Date;
  created_at: Date;
  updated_at: Date;
}

interface PetListingWithOrganizationRow extends PetListingRow {
  organization_name: string;
  organization_type: string;
  organization_phone: string;
  county_name?: string;
  sub_county_name?: string;
}

interface PhotoRow {
  id: string;
  listing_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  display_order: number;
  uploaded_at: Date;
}

interface ListingHistoryRow {
  id: string;
  listing_id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by: string;
  changed_at: Date;
}

export class PetListingModel {
  /**
   * Create a new pet listing with photos
   */
  static async create(listingData: CreatePetListingDTO, userId: string): Promise<PetListing> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Validate that at least one photo is provided
      if (!listingData.photos || listingData.photos.length === 0) {
        throw new ValidationError('At least one photo is required');
      }

      // Create pet listing
      const listingQuery = `
        INSERT INTO pet_listings (
          organization_id, name, species, breed, 
          age_years, age_months, size, gender, description, location,
          county_id, sub_county_id, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'available')
        RETURNING id, organization_id, name, species, breed, age_years, age_months,
                  size, gender, description, location, status, is_featured, featured_until,
                  county_id, sub_county_id, created_at, updated_at
      `;

      const listingResult = await client.query(listingQuery, [
        listingData.organization_id,
        listingData.name,
        listingData.species,
        listingData.breed || null,
        listingData.age_years || null,
        listingData.age_months || null,
        listingData.size || null,
        listingData.gender || null,
        listingData.description,
        listingData.location,
        listingData.county_id || null,
        listingData.sub_county_id || null,
      ]);

      const listing = listingResult.rows[0];

      // Store photo metadata
      const photoQuery = `
        INSERT INTO photos (listing_id, file_name, file_path, file_type, file_size, display_order)
        VALUES ($1, $2, $3, $4, $5, $6)
      `;

      for (let i = 0; i < listingData.photos.length; i++) {
        const photo = listingData.photos[i];
        await client.query(photoQuery, [
          listing.id,
          photo.originalname,
          photo.path,
          photo.mimetype,
          photo.size,
          i, // display_order
        ]);
      }

      // Record creation in history
      await this.recordHistory(
        client,
        listing.id,
        'status',
        null,
        'available',
        userId
      );

      await client.query('COMMIT');

      return this.mapToPetListing(listing);
    } catch (error) {
      await client.query('ROLLBACK');

      if (error instanceof ValidationError) {
        throw error;
      }

      if ((error as any).code === '23503') {
        // Foreign key violation
        throw new ValidationError('Organization not found');
      }

      console.error('Failed to create pet listing:', error);
      throw new DatabaseError('Failed to create pet listing');
    } finally {
      client.release();
    }
  }

  /**
   * Find pet listing by ID
   */
  static async findById(id: string): Promise<PetListing | null> {
    try {
      const query = `
        SELECT id, organization_id, name, species, breed, age_years, age_months,
               size, gender, description, location, status, is_featured, featured_until,
               county_id, sub_county_id, created_at, updated_at
        FROM pet_listings
        WHERE id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToPetListing(result.rows[0]);
    } catch (error) {
      console.error('Failed to find pet listing by ID:', error);
      throw new DatabaseError('Failed to find pet listing');
    }
  }

  /**
   * Get photos for a listing
   */
  static async getPhotos(listingId: string): Promise<Photo[]> {
    try {
      const query = `
        SELECT id, listing_id, file_name, file_path, file_type, file_size, display_order, uploaded_at
        FROM photos
        WHERE listing_id = $1
        ORDER BY display_order ASC
      `;

      const result = await db.query(query, [listingId]);

      return result.rows.map((row: PhotoRow) => this.mapToPhoto(row));
    } catch (error) {
      console.error('Failed to get photos:', error);
      throw new DatabaseError('Failed to get photos');
    }
  }

  /**
   * Update pet listing
   */
  static async update(
    id: string,
    updates: UpdatePetListingDTO,
    userId: string
  ): Promise<PetListing> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Get current listing for history tracking
      const currentQuery = `
        SELECT id, organization_id, name, species, breed, age_years, age_months,
               size, gender, description, location, status, is_featured, featured_until,
               county_id, sub_county_id, created_at, updated_at
        FROM pet_listings
        WHERE id = $1
      `;
      const currentResult = await client.query(currentQuery, [id]);

      if (currentResult.rows.length === 0) {
        throw new ValidationError('Pet listing not found');
      }

      const currentListing = currentResult.rows[0];

      // Build update query dynamically
      const fields: string[] = [];
      const values: unknown[] = [];
      let paramCount = 1;

      if (updates.name !== undefined) {
        fields.push(`name = $${paramCount++}`);
        values.push(updates.name);
        await this.recordHistory(client, id, 'name', currentListing.name, updates.name, userId);
      }

      if (updates.species !== undefined) {
        fields.push(`species = $${paramCount++}`);
        values.push(updates.species);
        await this.recordHistory(client, id, 'species', currentListing.species, updates.species, userId);
      }

      if (updates.breed !== undefined) {
        fields.push(`breed = $${paramCount++}`);
        values.push(updates.breed);
        await this.recordHistory(client, id, 'breed', currentListing.breed, updates.breed, userId);
      }

      if (updates.age_years !== undefined) {
        fields.push(`age_years = $${paramCount++}`);
        values.push(updates.age_years);
        await this.recordHistory(client, id, 'age_years', currentListing.age_years?.toString(), updates.age_years?.toString(), userId);
      }

      if (updates.age_months !== undefined) {
        fields.push(`age_months = $${paramCount++}`);
        values.push(updates.age_months);
        await this.recordHistory(client, id, 'age_months', currentListing.age_months?.toString(), updates.age_months?.toString(), userId);
      }

      if (updates.size !== undefined) {
        fields.push(`size = $${paramCount++}`);
        values.push(updates.size);
        await this.recordHistory(client, id, 'size', currentListing.size, updates.size, userId);
      }

      if (updates.gender !== undefined) {
        fields.push(`gender = $${paramCount++}`);
        values.push(updates.gender);
        await this.recordHistory(client, id, 'gender', currentListing.gender, updates.gender, userId);
      }

      if (updates.description !== undefined) {
        fields.push(`description = $${paramCount++}`);
        values.push(updates.description);
        await this.recordHistory(client, id, 'description', currentListing.description, updates.description, userId);
      }

      if (updates.location !== undefined) {
        fields.push(`location = $${paramCount++}`);
        values.push(updates.location);
        await this.recordHistory(client, id, 'location', currentListing.location, updates.location, userId);
      }

      if (updates.county_id !== undefined) {
        fields.push(`county_id = $${paramCount++}`);
        values.push(updates.county_id);
        await this.recordHistory(client, id, 'county_id', currentListing.county_id?.toString(), updates.county_id?.toString(), userId);
      }

      if (updates.sub_county_id !== undefined) {
        fields.push(`sub_county_id = $${paramCount++}`);
        values.push(updates.sub_county_id);
        await this.recordHistory(client, id, 'sub_county_id', currentListing.sub_county_id?.toString(), updates.sub_county_id?.toString(), userId);
      }

      if (updates.status !== undefined) {
        fields.push(`status = $${paramCount++}`);
        values.push(updates.status);
        await this.recordHistory(client, id, 'status', currentListing.status, updates.status, userId);
      }

      if (fields.length === 0) {
        throw new ValidationError('No fields to update');
      }

      values.push(id);

      const updateQuery = `
        UPDATE pet_listings
        SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramCount}
        RETURNING id, organization_id, name, species, breed, age_years, age_months,
                  size, gender, description, location, status, is_featured, featured_until,
                  county_id, sub_county_id, created_at, updated_at
      `;

      const result = await client.query(updateQuery, values);

      await client.query('COMMIT');

      return this.mapToPetListing(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');

      if (error instanceof ValidationError) {
        throw error;
      }

      console.error('Failed to update pet listing:', error);
      throw new DatabaseError('Failed to update pet listing');
    } finally {
      client.release();
    }
  }

  /**
   * Change listing status
   */
  static async changeStatus(
    id: string,
    newStatus: ListingStatus,
    userId: string
  ): Promise<PetListing> {
    return this.update(id, { status: newStatus }, userId);
  }

  /**
   * Get listing history
   */
  static async getHistory(listingId: string): Promise<ListingHistory[]> {
    try {
      const query = `
        SELECT id, listing_id, field_name, old_value, new_value, changed_by, changed_at
        FROM listing_history
        WHERE listing_id = $1
        ORDER BY changed_at DESC
      `;

      const result = await db.query(query, [listingId]);

      return result.rows.map((row: ListingHistoryRow) => this.mapToListingHistory(row));
    } catch (error) {
      console.error('Failed to get listing history:', error);
      throw new DatabaseError('Failed to get listing history');
    }
  }

  /**
   * Get listings by organization
   */
  static async getByOrganization(organizationId: string): Promise<PetListing[]> {
    try {
      const query = `
        SELECT id, organization_id, name, species, breed, age_years, age_months,
               size, gender, description, location, status, is_featured, featured_until,
               county_id, sub_county_id, created_at, updated_at
        FROM pet_listings
        WHERE organization_id = $1
        ORDER BY created_at DESC
      `;

      const result = await db.query(query, [organizationId]);

      return result.rows.map((row: PetListingRow) => this.mapToPetListing(row));
    } catch (error) {
      console.error('Failed to get listings by organization:', error);
      throw new DatabaseError('Failed to get listings by organization');
    }
  }

  /**
   * Search pet listings with filters
   * Returns only available listings from verified organizations
   * Sorted by creation date (descending) by default
   */
  static async search(filters?: SearchFilters): Promise<{ listings: PetListingWithOrganization[], totalCount: number }> {
    try {
      let query = `
        SELECT 
          pl.id, pl.organization_id, pl.name, pl.species, pl.breed, 
          pl.age_years, pl.age_months, pl.size, pl.gender, pl.description, 
          pl.location, pl.status, pl.is_featured, pl.featured_until,
          pl.county_id, pl.sub_county_id,
          pl.created_at, pl.updated_at,
          op.organization_name, op.organization_type, op.phone as organization_phone,
          c.name as county_name, sc.name as sub_county_name
        FROM pet_listings pl
        INNER JOIN organization_profiles op ON pl.organization_id = op.id
        LEFT JOIN counties c ON pl.county_id = c.id
        LEFT JOIN sub_counties sc ON pl.sub_county_id = sc.id
        WHERE pl.status = 'available'
          AND op.verification_status = 'verified'
      `;

      const params: unknown[] = [];
      let paramCount = 1;

      // Apply filters
      if (filters?.species) {
        query += ` AND pl.species = $${paramCount}`;
        params.push(filters.species);
        paramCount++;
      }

      if (filters?.breed) {
        query += ` AND pl.breed ILIKE $${paramCount}`;
        params.push(`%${filters.breed}%`);
        paramCount++;
      }

      if (filters?.size) {
        query += ` AND pl.size = $${paramCount}`;
        params.push(filters.size);
        paramCount++;
      }

      if (filters?.location) {
        query += ` AND pl.location ILIKE $${paramCount}`;
        params.push(`%${filters.location}%`);
        paramCount++;
      }

      if (filters?.county_id) {
        query += ` AND pl.county_id = $${paramCount}`;
        params.push(filters.county_id);
        paramCount++;
      }

      if (filters?.sub_county_id) {
        query += ` AND pl.sub_county_id = $${paramCount}`;
        params.push(filters.sub_county_id);
        paramCount++;
      }

      // Age range filter (convert years and months to total months for comparison)
      if (filters?.age_min !== undefined) {
        query += ` AND (COALESCE(pl.age_years, 0) * 12 + COALESCE(pl.age_months, 0)) >= $${paramCount}`;
        params.push(filters.age_min);
        paramCount++;
      }

      if (filters?.age_max !== undefined) {
        query += ` AND (COALESCE(pl.age_years, 0) * 12 + COALESCE(pl.age_months, 0)) <= $${paramCount}`;
        params.push(filters.age_max);
        paramCount++;
      }

      // Keyword search across name, breed, and description
      if (filters?.keyword) {
        query += ` AND (
          pl.name ILIKE $${paramCount} OR 
          pl.breed ILIKE $${paramCount} OR 
          pl.description ILIKE $${paramCount}
        )`;
        params.push(`%${filters.keyword}%`);
        paramCount++;
      }

      // Sort by featured status first, then by creation date
      query += ` ORDER BY 
        CASE 
          WHEN pl.is_featured = true AND (pl.featured_until IS NULL OR pl.featured_until > NOW()) THEN 0
          ELSE 1
        END,
        pl.created_at DESC
      `;

      // Get total count before pagination
      const countQuery = `SELECT COUNT(*) FROM (${query}) as search_result`;
      const countResult = await db.query(countQuery, params);
      const totalCount = parseInt(countResult.rows[0].count, 10);

      // Apply pagination
      const page = filters?.page || 1;
      const limit = filters?.limit || 12;
      const offset = (page - 1) * limit;

      query += ` LIMIT $${paramCount++} OFFSET $${paramCount++}`;
      params.push(limit, offset);

      const result = await db.query(query, params);

      return {
        listings: result.rows.map((row: PetListingWithOrganizationRow) => this.mapToPetListingWithOrganization(row)),
        totalCount
      };
    } catch (error) {
      console.error('Failed to search pet listings:', error);
      throw new DatabaseError('Failed to search pet listings');
    }
  }

  /**
   * Get listing detail with organization information
   */
  static async getListingDetail(id: string): Promise<PetListingWithOrganization | null> {
    try {
      const query = `
        SELECT 
          pl.id, pl.organization_id, pl.name, pl.species, pl.breed, 
          pl.age_years, pl.age_months, pl.size, pl.gender, pl.description, 
          pl.location, pl.status, pl.is_featured, pl.featured_until,
          pl.county_id, pl.sub_county_id,
          pl.created_at, pl.updated_at,
          op.organization_name, op.organization_type, op.phone as organization_phone,
          c.name as county_name, sc.name as sub_county_name
        FROM pet_listings pl
        INNER JOIN organization_profiles op ON pl.organization_id = op.id
        LEFT JOIN counties c ON pl.county_id = c.id
        LEFT JOIN sub_counties sc ON pl.sub_county_id = sc.id
        WHERE pl.id = $1
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToPetListingWithOrganization(result.rows[0]);
    } catch (error) {
      console.error('Failed to get listing detail:', error);
      throw new DatabaseError('Failed to get listing detail');
    }
  }

  /**
   * Record a change in listing history
   */
  private static async recordHistory(
    client: any,
    listingId: string,
    fieldName: string,
    oldValue: string | null,
    newValue: string | null,
    userId: string
  ): Promise<void> {
    const query = `
      INSERT INTO listing_history (listing_id, field_name, old_value, new_value, changed_by)
      VALUES ($1, $2, $3, $4, $5)
    `;

    await client.query(query, [listingId, fieldName, oldValue, newValue, userId]);
  }

  /**
   * Map database row to PetListing interface
   */
  private static mapToPetListing(row: PetListingRow): PetListing {
    return {
      id: row.id,
      organization_id: row.organization_id,
      name: row.name,
      species: row.species as PetSpecies,
      breed: row.breed,
      age_years: row.age_years,
      age_months: row.age_months,
      size: row.size as PetSize,
      gender: row.gender as PetGender,
      description: row.description,
      location: row.location,
      county_id: row.county_id,
      sub_county_id: row.sub_county_id,
      status: row.status as ListingStatus,
      is_featured: row.is_featured,
      featured_until: row.featured_until,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Map database row to Photo interface
   */
  private static mapToPhoto(row: PhotoRow): Photo {
    return {
      id: row.id,
      listing_id: row.listing_id,
      file_name: row.file_name,
      file_path: row.file_path,
      file_type: row.file_type,
      file_size: row.file_size,
      display_order: row.display_order,
      uploaded_at: row.uploaded_at,
    };
  }

  /**
   * Map database row to ListingHistory interface
   */
  private static mapToListingHistory(row: ListingHistoryRow): ListingHistory {
    return {
      id: row.id,
      listing_id: row.listing_id,
      field_name: row.field_name,
      old_value: row.old_value,
      new_value: row.new_value,
      changed_by: row.changed_by,
      changed_at: row.changed_at,
    };
  }

  /**
   * Feature a listing for a specified duration
   */
  static async featureListing(
    listingId: string,
    durationDays: number,
    userId: string
  ): Promise<PetListing> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Calculate featured_until date
      const featuredUntil = new Date();
      featuredUntil.setDate(featuredUntil.getDate() + durationDays);

      const query = `
        UPDATE pet_listings
        SET is_featured = true, featured_until = $1
        WHERE id = $2
        RETURNING id, organization_id, name, species, breed, age_years, age_months,
                  size, gender, description, location, status, is_featured, featured_until,
                  created_at, updated_at
      `;

      const result = await client.query(query, [featuredUntil, listingId]);

      if (result.rows.length === 0) {
        throw new ValidationError('Pet listing not found');
      }

      // Record in history
      await this.recordHistory(
        client,
        listingId,
        'is_featured',
        'false',
        'true',
        userId
      );

      await client.query('COMMIT');

      return this.mapToPetListing(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');

      if (error instanceof ValidationError) {
        throw error;
      }

      console.error('Failed to feature listing:', error);
      throw new DatabaseError('Failed to feature listing');
    } finally {
      client.release();
    }
  }

  /**
   * Unfeature a listing
   */
  static async unfeatureListing(listingId: string, userId: string): Promise<PetListing> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      const query = `
        UPDATE pet_listings
        SET is_featured = false, featured_until = NULL
        WHERE id = $1
        RETURNING id, organization_id, name, species, breed, age_years, age_months,
                  size, gender, description, location, status, is_featured, featured_until,
                  created_at, updated_at
      `;

      const result = await client.query(query, [listingId]);

      if (result.rows.length === 0) {
        throw new ValidationError('Pet listing not found');
      }

      // Record in history
      await this.recordHistory(
        client,
        listingId,
        'is_featured',
        'true',
        'false',
        userId
      );

      await client.query('COMMIT');

      return this.mapToPetListing(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');

      if (error instanceof ValidationError) {
        throw error;
      }

      console.error('Failed to unfeature listing:', error);
      throw new DatabaseError('Failed to unfeature listing');
    } finally {
      client.release();
    }
  }

  /**
   * Get count of featured listings for an organization
   */
  static async getFeaturedCount(organizationId: string): Promise<number> {
    try {
      const query = `
        SELECT COUNT(*) as count
        FROM pet_listings
        WHERE organization_id = $1
          AND is_featured = true
          AND (featured_until IS NULL OR featured_until > NOW())
      `;

      const result = await db.query(query, [organizationId]);

      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      console.error('Failed to get featured count:', error);
      throw new DatabaseError('Failed to get featured count');
    }
  }

  /**
   * Expire featured listings that have passed their featured_until date
   * This should be called by a scheduled job
   */
  static async expireFeaturedListings(): Promise<string[]> {
    try {
      const query = `
        UPDATE pet_listings
        SET is_featured = false
        WHERE is_featured = true
          AND featured_until IS NOT NULL
          AND featured_until <= NOW()
        RETURNING id
      `;

      const result = await db.query(query);

      return result.rows.map((row: { id: string }) => row.id);
    } catch (error) {
      console.error('Failed to expire featured listings:', error);
      throw new DatabaseError('Failed to expire featured listings');
    }
  }

  /**
   * Map database row to PetListingWithOrganization interface
   */
  private static mapToPetListingWithOrganization(row: PetListingWithOrganizationRow): PetListingWithOrganization {
    return {
      id: row.id,
      organization_id: row.organization_id,
      name: row.name,
      species: row.species as PetSpecies,
      breed: row.breed,
      age_years: row.age_years,
      age_months: row.age_months,
      size: row.size as PetSize,
      gender: row.gender as PetGender,
      description: row.description,
      location: row.location,
      county_id: row.county_id,
      sub_county_id: row.sub_county_id,
      status: row.status as ListingStatus,
      is_featured: row.is_featured,
      featured_until: row.featured_until,
      created_at: row.created_at,
      updated_at: row.updated_at,
      organization_name: row.organization_name,
      organization_type: row.organization_type,
      organization_phone: row.organization_phone,
      county_name: row.county_name,
      sub_county_name: row.sub_county_name,
    };
  }
}
