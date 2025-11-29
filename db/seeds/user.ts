import { db } from '@/db';
import { hash } from 'better-auth/utils/password';
import { randomUUID } from 'crypto';

async function main() {
    try {
        console.log('🔍 Checking if admin user exists...');
        
        // Check if user already exists
        const existingUser = await db.execute({
            sql: 'SELECT id FROM user WHERE email = ?',
            args: ['LimaBarberClub10@gmail.com']
        });

        if (existingUser.rows.length > 0) {
            console.log('⚠️ Admin user already exists, skipping seeding');
            return;
        }

        console.log('📝 Creating new admin user...');

        // Generate user ID
        const userId = randomUUID();
        const accountId = userId;

        // Hash the password
        console.log('🔐 Hashing password...');
        const hashedPassword = await hash('LimaBarberClub10@');

        // Get Unix timestamp in seconds
        const timestamp = Math.floor(Date.now() / 1000);

        // Insert user
        console.log('💾 Inserting user record...');
        await db.execute({
            sql: `INSERT INTO user (id, name, email, email_verified, image, created_at, updated_at) 
                  VALUES (?, ?, ?, ?, ?, ?, ?)`,
            args: [
                userId,
                'Administrador',
                'LimaBarberClub10@gmail.com',
                1,
                null,
                timestamp,
                timestamp
            ]
        });

        // Insert account
        console.log('🔑 Inserting account record...');
        await db.execute({
            sql: `INSERT INTO account (id, account_id, provider_id, user_id, password, access_token, refresh_token, id_token, access_token_expires_at, refresh_token_expires_at, scope, created_at, updated_at) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
                randomUUID(),
                accountId,
                'credential',
                userId,
                hashedPassword,
                null,
                null,
                null,
                null,
                null,
                null,
                timestamp,
                timestamp
            ]
        });

        // Verify the insert
        console.log('✅ Verifying user creation...');
        const verifyUser = await db.execute({
            sql: 'SELECT id, name, email, email_verified FROM user WHERE id = ?',
            args: [userId]
        });

        const verifyAccount = await db.execute({
            sql: 'SELECT id, account_id, provider_id, user_id FROM account WHERE user_id = ?',
            args: [userId]
        });

        if (verifyUser.rows.length > 0 && verifyAccount.rows.length > 0) {
            console.log('✅ Admin user seeded successfully!');
            console.log('📊 User Details:', {
                id: userId,
                email: 'LimaBarberClub10@gmail.com',
                name: 'Administrador',
                emailVerified: true
            });
        } else {
            throw new Error('Verification failed: User or account not found after insert');
        }

    } catch (error) {
        console.error('❌ Seeder failed:', error);
        throw error;
    }
}

main().catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
});