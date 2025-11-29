import { NextResponse } from 'next/server';
import { sendWhatsAppMessage, validatePhoneNumber, type WhatsAppMessageType } from '@/lib/whatsapp';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bookingId, messageType } = body as { bookingId: number; messageType: WhatsAppMessageType };

    if (!bookingId || !messageType) {
      return NextResponse.json(
        { error: 'Missing required fields: bookingId and messageType' },
        { status: 400 }
      );
    }

    // Fetch booking with related data
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, bookingId),
      with: {
        customer: true,
        barber: true,
        service: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Validate phone number
    if (!validatePhoneNumber(booking.customer.phone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Must be in E.164 format (e.g., +51987654321)' },
        { status: 400 }
      );
    }

    // Send WhatsApp message
    const success = await sendWhatsAppMessage({
      to: booking.customer.phone,
      type: messageType,
      bookingDetails: {
        customerName: booking.customer.name,
        barberName: booking.barber.name,
        serviceName: booking.service.name,
        date: booking.bookingDate,
        time: booking.bookingTime,
        price: booking.service.price,
      },
    });

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to send WhatsApp message. Check Twilio configuration.' },
        { status: 500 }
      );
    }

    // Update reminder sent flag if it's a reminder
    if (messageType === 'reminder') {
      await db.update(bookings)
        .set({ reminderSent: true })
        .where(eq(bookings.id, bookingId));
    }

    return NextResponse.json({
      success: true,
      message: 'WhatsApp message sent successfully',
    });
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return NextResponse.json(
      { error: 'Failed to send WhatsApp message' },
      { status: 500 }
    );
  }
}
