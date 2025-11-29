import { NextResponse } from 'next/server';
import { db } from '@/db';
import { customers, bookings, barbers, services } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get('id');

    if (customerId) {
      // Get specific customer with their bookings
      const customer = await db.select().from(customers).where(eq(customers.id, parseInt(customerId))).limit(1);
      
      if (customer.length === 0) {
        return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
      }

      const customerBookings = await db
        .select({
          id: bookings.id,
          bookingDate: bookings.bookingDate,
          bookingTime: bookings.bookingTime,
          status: bookings.status,
          notes: bookings.notes,
          reminderSent: bookings.reminderSent,
          createdAt: bookings.createdAt,
          barber: {
            id: barbers.id,
            name: barbers.name,
          },
          service: {
            id: services.id,
            name: services.name,
            price: services.price,
            durationMinutes: services.durationMinutes,
          },
        })
        .from(bookings)
        .leftJoin(barbers, eq(bookings.barberId, barbers.id))
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .where(eq(bookings.customerId, parseInt(customerId)))
        .orderBy(desc(bookings.bookingDate), desc(bookings.bookingTime));

      return NextResponse.json({
        customer: customer[0],
        bookings: customerBookings,
      });
    }

    // Get all customers
    const allCustomers = await db.select().from(customers).orderBy(desc(customers.createdAt));
    
    // Get booking counts for each customer
    const customersWithStats = await Promise.all(
      allCustomers.map(async (customer) => {
        const customerBookings = await db
          .select()
          .from(bookings)
          .where(eq(bookings.customerId, customer.id));
        
        return {
          ...customer,
          totalBookings: customerBookings.length,
          completedBookings: customerBookings.filter(b => b.status === 'completed').length,
          upcomingBookings: customerBookings.filter(b => 
            b.status === 'confirmed' || b.status === 'pending'
          ).length,
        };
      })
    );

    return NextResponse.json(customersWithStats);
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, name, phone, email, notes } = body;

    const updatedCustomer = await db
      .update(customers)
      .set({ name, phone, email, notes })
      .where(eq(customers.id, parseInt(id)))
      .returning();

    if (updatedCustomer.length === 0) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json(updatedCustomer[0]);
  } catch (error) {
    console.error('Error updating customer:', error);
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}
