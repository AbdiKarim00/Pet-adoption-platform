import db from './connection';

async function checkMigrations(): Promise<void> {
    try {
        const result = await db.query('SELECT name FROM migrations ORDER BY executed_at DESC');
        console.log('Executed migrations:');
        result.rows.forEach((row: any) => console.log(`- ${row.name}`));
    } catch (error) {
        console.error('Failed to check migrations:', error);
    } finally {
        await db.close();
    }
}

checkMigrations();
