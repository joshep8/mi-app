import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { user, account } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { sql } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const adminEmail = 'LimaBarberClub10@gmail.com';
    const adminPassword = 'LimaBarberClub10@';

    // Check if user already exists using raw SQL
    const existingUserResult = await db.execute(
      sql`SELECT id FROM user WHERE email = ${adminEmail} LIMIT 1`
    );

    if (existingUserResult.rows.length > 0) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 409 }
      );
    }

    // Generate user ID and hash password with bcrypt
    const userId = randomUUID();
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const timestamp = Math.floor(Date.now() / 1000);

    // Insert user using raw SQL
    await db.execute(
      sql`INSERT INTO user (id, name, email, email_verified, image, created_at, updated_at) 
          VALUES (${userId}, ${'Administrador'}, ${adminEmail}, ${1}, ${null}, ${timestamp}, ${timestamp})`
    );

    // Insert account using raw SQL
    const accountId = randomUUID();
    await db.execute(
      sql`INSERT INTO account (id, account_id, provider_id, user_id, password, access_token, refresh_token, id_token, access_token_expires_at, refresh_token_expires_at, scope, created_at, updated_at) 
          VALUES (${accountId}, ${userId}, ${'credential'}, ${userId}, ${hashedPassword}, ${null}, ${null}, ${null}, ${null}, ${null}, ${null}, ${timestamp}, ${timestamp})`
    );

    // Verify the insert using raw SQL
    const createdUserResult = await db.execute(
      sql`SELECT id, name, email, email_verified FROM user WHERE id = ${userId} LIMIT 1`
    );

    if (createdUserResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      );
    }

    const createdUser = createdUserResult.rows[0];

    return NextResponse.json(
      {
        message: 'Admin user created successfully',
        user: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          emailVerified: createdUser.email_verified
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST /api/admin/create-user error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}