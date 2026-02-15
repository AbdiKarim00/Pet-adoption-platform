import db from './connection';

async function checkColumns(): Promise<void> {
    try {
        const result = await db.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'organization_profiles'
    `);
        console.log('Columns in organization_profiles:');
        result.rows.forEach((row: any) => console.log(`- ${row.column_name}`));
    } catch (error) {
        console.error('Failed to check columns:', error);
    } finally {
        await db.close();
    }
}

checkColumns();
