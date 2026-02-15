import { db } from '../database/connection';
import { County, SubCounty } from '../types/petListing';

export class RegionModel {
    /**
     * Get all counties
     */
    static async getAllCounties(): Promise<County[]> {
        const query = 'SELECT * FROM counties ORDER BY name ASC';
        const { rows } = await db.query(query);
        return rows;
    }

    /**
     * Get sub-counties for a specific county
     */
    static async getSubCountiesByCounty(countyId: number): Promise<SubCounty[]> {
        const query = 'SELECT * FROM sub_counties WHERE county_id = $1 ORDER BY name ASC';
        const { rows } = await db.query(query, [countyId]);
        return rows;
    }

    /**
     * Get county by ID
     */
    static async getCountyById(id: number): Promise<County | null> {
        const query = 'SELECT * FROM counties WHERE id = $1';
        const { rows } = await db.query(query, [id]);
        return rows[0] || null;
    }

    /**
     * Get sub-county by ID
     */
    static async getSubCountyById(id: number): Promise<SubCounty | null> {
        const query = 'SELECT * FROM sub_counties WHERE id = $1';
        const { rows } = await db.query(query, [id]);
        return rows[0] || null;
    }
}
