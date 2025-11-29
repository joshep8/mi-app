import { NextResponse } from 'next/server';
import { db } from '@/db';
import { barbers } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const allBarbers = await db.select().from(barbers).where(eq(barbers.available, true));
    return NextResponse.json(allBarbers);
  } catch (error) {
    console.error('Error fetching barbers:', error);
    return NextResponse.json({ error: 'Failed to fetch barbers' }, { status: 500 });
  }
}
