import fs from 'fs';
import path from 'path';
import db from './connection';

async function runSeeds(): Promise<void> {
    try {
        console.log('Starting database seeding...');

        const seedsDir = path.join(__dirname, 'seeds');
        if (!fs.existsSync(seedsDir)) {
            console.log('No seeds directory found. Skipping.');
            return;
        }

        const seedFiles = fs
            .readdirSync(seedsDir)
            .filter((file) => file.endsWith('.sql'))
            .sort();

        for (const file of seedFiles) {
            console.log(`Executing seed: ${file}`);
            const filePath = path.join(seedsDir, file);
            const sql = fs.readFileSync(filePath, 'utf-8');

            await db.query(sql);
            console.log(`Successfully executed seed: ${file}`);
        }

        console.log('All seeds completed successfully');
    } catch (error) {
        console.error('Seeding failed:', error);
        throw error;
    } finally {
        await db.close();
    }
}

runSeeds()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
