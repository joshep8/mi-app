import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings, customers, barbers, services } from '@/db/schema';
import { eq, and, gte, lte, desc } from 'drizzle-orm';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const status = searchParams.get('status');

    // Build query with joins
    let query = db
      .select({
        id: bookings.id,
        bookingDate: bookings.bookingDate,
        bookingTime: bookings.bookingTime,
        status: bookings.status,
        notes: bookings.notes,
        reminderSent: bookings.reminderSent,
        createdAt: bookings.createdAt,
        customer: {
          id: customers.id,
          name: customers.name,
          phone: customers.phone,
          email: customers.email,
        },
        barber: {
          id: barbers.id,
          name: barbers.name,
          photoUrl: barbers.photoUrl,
        },
        service: {
          id: services.id,
          name: services.name,
          price: services.price,
          durationMinutes: services.durationMinutes,
        },
      })
      .from(bookings)
      .leftJoin(customers, eq(bookings.customerId, customers.id))
      .leftJoin(barbers, eq(bookings.barberId, barbers.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .orderBy(desc(bookings.bookingDate), desc(bookings.bookingTime));

    const allBookings = await query;

    // Filter by date range and status if provided
    let filteredBookings = allBookings;
    
    if (startDate) {
      filteredBookings = filteredBookings.filter(b => b.bookingDate >= startDate);
    }
    
    if (endDate) {
      filteredBookings = filteredBookings.filter(b => b.bookingDate <= endDate);
    }
    
    if (status && status !== 'all') {
      filteredBookings = filteredBookings.filter(b => b.status === status);
    }

    return NextResponse.json(filteredBookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}
