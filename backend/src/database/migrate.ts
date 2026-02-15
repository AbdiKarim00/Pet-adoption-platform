import fs from 'fs';
import path from 'path';
import db from './connection';

async function createMigrationsTable(): Promise<void> {
  const query = `
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await db.query(query);
}

async function getExecutedMigrations(): Promise<string[]> {
  const result = await db.query('SELECT name FROM migrations ORDER BY id');
  return result.rows.map((row: any) => row.name);
}

async function recordMigration(name: string): Promise<void> {
  await db.query('INSERT INTO migrations (name) VALUES ($1)', [name]);
}

async function runMigrations(): Promise<void> {
  try {
    console.log('Starting database migrations...');

    await createMigrationsTable();
    const executedMigrations = await getExecutedMigrations();

    const migrationsDir = path.join(__dirname, 'migrations');
    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    for (const file of migrationFiles) {
      const migrationName = file.replace('.sql', '');

      if (executedMigrations.includes(migrationName)) {
        console.log(`Skipping already executed migration: ${migrationName}`);
        continue;
      }

      console.log(`Executing migration: ${migrationName}`);
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf-8');

      await db.query(sql);
      await recordMigration(migrationName);

      console.log(`Successfully executed migration: ${migrationName}`);
    }

    console.log('All migrations completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await db.close();
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { runMigrations };
