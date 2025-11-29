import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { user, account } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const adminEmail = 'LimaBarberClub10@gmail.com';
    const adminPassword = 'LimaBarberClub10@';

    // Delete existing user and account if they exist
    const existingUser = await db.select().from(user).where(eq(user.email, adminEmail)).limit(1);
    
    if (existingUser.length > 0) {
      const userId = existingUser[0].id;
      // Delete account first (has foreign key to user)
      await db.delete(account).where(eq(account.userId, userId));
      // Delete user
      await db.delete(user).where(eq(user.id, userId));
      console.log('✅ Deleted existing user and account');
    }

    // Use better-auth's public registration endpoint
    // This will handle scrypt hashing internally
    const signUpResponse = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: adminEmail,
        password: adminPassword,
        name: 'Administrador',
      }),
    });

    if (!signUpResponse.ok) {
      const errorData = await signUpResponse.json().catch(() => ({}));
      throw new Error(`Sign up failed: ${JSON.stringify(errorData)}`);
    }

    console.log('✅ Admin user created via better-auth sign-up endpoint');

    // Verify user was created
    const createdUser = await db.select().from(user).where(eq(user.email, adminEmail)).limit(1);
    
    if (createdUser.length === 0) {
      throw new Error('User was not created');
    }

    const createdAccount = await db.select().from(account).where(eq(account.userId, createdUser[0].id)).limit(1);

    return NextResponse.json(
      {
        message: 'Admin user created successfully via better-auth',
        user: {
          id: createdUser[0].id,
          name: createdUser[0].name,
          email: createdUser[0].email,
          emailVerified: createdUser[0].emailVerified
        },
        account: {
          accountId: createdAccount[0]?.accountId || 'N/A',
          providerId: createdAccount[0]?.providerId || 'N/A',
          passwordLength: createdAccount[0]?.password?.length || 0
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST /api/admin/setup-user error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}