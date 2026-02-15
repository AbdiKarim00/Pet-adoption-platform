import fs from 'fs';
import path from 'path';
import db from './connection';

async function forceFixSchema(): Promise<void> {
    try {
        console.log('Force fixing database schema...');

        // 1. Ensure coordinate columns exist
        console.log('Adding coordinate columns if missing...');
        await db.query(`
      ALTER TABLE organization_profiles 
      ADD COLUMN IF NOT EXISTS latitude DECIMAL(9,6),
      ADD COLUMN IF NOT EXISTS longitude DECIMAL(9,6)
    `);

        await db.query(`
      DO $$ 
      BEGIN 
          IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'valid_latitude') THEN
              ALTER TABLE organization_profiles ADD CONSTRAINT valid_latitude CHECK (latitude BETWEEN -90 AND 90);
          END IF;
          IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'valid_longitude') THEN
              ALTER TABLE organization_profiles ADD CONSTRAINT valid_longitude CHECK (longitude BETWEEN -180 AND 180);
          END IF;
      END $$;
    `);

        // 2. Synchronize migrations table
        console.log('Synchronizing migrations table...');
        const migrationsDir = path.join(__dirname, 'migrations');
        const migrationFiles = fs
            .readdirSync(migrationsDir)
            .filter((file) => file.endsWith('.sql'))
            .sort();

        for (const file of migrationFiles) {
            const migrationName = file.replace('.sql', '');
            try {
                await db.query('INSERT INTO migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [migrationName]);
                console.log(`Marked as executed: ${migrationName}`);
            } catch (err) {
                console.warn(`Failed to mark ${migrationName}:`, err);
            }
        }

        console.log('Database state stabilized.');
    } catch (error) {
        console.error('Force fix failed:', error);
    } finally {
        await db.close();
    }
}

forceFixSchema();
