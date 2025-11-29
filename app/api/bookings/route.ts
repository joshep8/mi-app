import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings, customers } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { sendWhatsAppMessage, validatePhoneNumber } from '@/lib/whatsapp';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const barberId = searchParams.get('barberId');

    let query = db.select().from(bookings);
    
    if (date && barberId) {
      const allBookings = await db.select().from(bookings)
        .where(
          and(
            eq(bookings.bookingDate, date),
            eq(bookings.barberId, parseInt(barberId))
          )
        );
      return NextResponse.json(allBookings);
    }

    const allBookings = await query;
    return NextResponse.json(allBookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customerName, customerPhone, customerEmail, customerNotes, barberId, serviceId, bookingDate, bookingTime, notes } = body;

    // Check if customer exists by phone
    let customer = await db.select().from(customers).where(eq(customers.phone, customerPhone)).limit(1);
    
    let customerId;
    if (customer.length === 0) {
      // Create new customer
      const newCustomer = await db.insert(customers).values({
        name: customerName,
        phone: customerPhone,
        email: customerEmail || null,
        notes: customerNotes || null,
        createdAt: new Date().toISOString(),
      }).returning();
      customerId = newCustomer[0].id;
    } else {
      customerId = customer[0].id;
    }

    // Create booking
    const newBooking = await db.insert(bookings).values({
      customerId,
      barberId: parseInt(barberId),
      serviceId: parseInt(serviceId),
      bookingDate,
      bookingTime,
      status: 'pending',
      notes: notes || null,
      reminderSent: false,
      createdAt: new Date().toISOString(),
    }).returning();

    // Send WhatsApp confirmation (async, don't wait)
    if (validatePhoneNumber(customerPhone)) {
      const bookingWithDetails = await db.query.bookings.findFirst({
        where: eq(bookings.id, newBooking[0].id),
        with: {
          customer: true,
          barber: true,
          service: true,
        },
      });

      if (bookingWithDetails) {
        sendWhatsAppMessage({
          to: bookingWithDetails.customer.phone,
          type: 'confirmation',
          bookingDetails: {
            customerName: bookingWithDetails.customer.name,
            barberName: bookingWithDetails.barber.name,
            serviceName: bookingWithDetails.service.name,
            date: bookingWithDetails.bookingDate,
            time: bookingWithDetails.bookingTime,
            price: bookingWithDetails.service.price,
          },
        }).catch(error => {
          console.error('Failed to send WhatsApp confirmation:', error);
        });
      }
    }

    return NextResponse.json(newBooking[0], { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}