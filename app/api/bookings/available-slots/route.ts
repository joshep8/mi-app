import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// Time slots from 9 AM to 8 PM in 30-minute intervals
const ALL_TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00'
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const barberId = searchParams.get('barberId');

    if (!date || !barberId) {
      return NextResponse.json({ error: 'Date and barberId are required' }, { status: 400 });
    }

    // Get all bookings for this barber on this date
    const existingBookings = await db.select()
      .from(bookings)
      .where(
        and(
          eq(bookings.bookingDate, date),
          eq(bookings.barberId, parseInt(barberId))
        )
      );

    // Get booked time slots (only confirmed and pending bookings)
    const bookedSlots = existingBookings
      .filter(b => b.status === 'confirmed' || b.status === 'pending')
      .map(b => b.bookingTime);

    // Filter out booked slots
    const availableSlots = ALL_TIME_SLOTS.filter(slot => !bookedSlots.includes(slot));

    return NextResponse.json({ availableSlots, bookedSlots });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    return NextResponse.json({ error: 'Failed to fetch available slots' }, { status: 500 });
  }
}
