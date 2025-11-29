import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings, customers, barbers, services } from '@/db/schema';
import { eq, and, or, lte, gte } from 'drizzle-orm';
import { sendWhatsAppMessage, validatePhoneNumber } from '@/lib/whatsapp';

// This endpoint sends two types of reminders:
// 1. Confirmation reminder: 5 minutes after booking is created
// 2. Pre-appointment reminder: 2 hours before the appointment

export async function POST(request: Request) {
  try {
    const results = {
      confirmationReminders: { sent: 0, failed: 0, errors: [] as string[] },
      preAppointmentReminders: { sent: 0, failed: 0, errors: [] as string[] },
    };

    // 1. CONFIRMATION REMINDERS (5 minutes after booking creation)
    const fiveMinutesAgo = new Date();
    fiveMinutesAgo.setMinutes(fiveMinutesAgo.getMinutes() - 5);
    const fiveMinutesAgoStr = fiveMinutesAgo.toISOString();

    const bookingsForConfirmationReminder = await db
      .select({
        booking: bookings,
        customer: customers,
        barber: barbers,
        service: services,
      })
      .from(bookings)
      .leftJoin(customers, eq(bookings.customerId, customers.id))
      .leftJoin(barbers, eq(bookings.barberId, barbers.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .where(
        and(
          or(
            eq(bookings.status, 'pending'),
            eq(bookings.status, 'confirmed')
          ),
          eq(bookings.confirmationReminderSent, false),
          lte(bookings.createdAt, fiveMinutesAgoStr)
        )
      );

    for (const record of bookingsForConfirmationReminder) {
      const { booking, customer, barber, service } = record;

      if (!customer || !barber || !service) {
        results.confirmationReminders.failed++;
        results.confirmationReminders.errors.push(`Missing data for booking ID ${booking.id}`);
        continue;
      }

      if (!validatePhoneNumber(customer.phone)) {
        results.confirmationReminders.failed++;
        results.confirmationReminders.errors.push(`Invalid phone for booking ID ${booking.id}`);
        continue;
      }

      const success = await sendWhatsAppMessage({
        to: customer.phone,
        type: 'confirmation_reminder',
        bookingDetails: {
          customerName: customer.name,
          barberName: barber.name,
          serviceName: service.name,
          date: booking.bookingDate,
          time: booking.bookingTime,
          price: service.price,
        },
      });

      if (success) {
        await db
          .update(bookings)
          .set({ 
            confirmationReminderSent: true,
            confirmationReminderSentAt: new Date().toISOString()
          })
          .where(eq(bookings.id, booking.id));
        results.confirmationReminders.sent++;
      } else {
        results.confirmationReminders.failed++;
        results.confirmationReminders.errors.push(`Failed to send confirmation reminder for booking ID ${booking.id}`);
      }
    }

    // 2. PRE-APPOINTMENT REMINDERS (2 hours before appointment)
    const now = new Date();
    const twoHoursLater = new Date();
    twoHoursLater.setHours(twoHoursLater.getHours() + 2);
    
    const todayStr = now.toISOString().split('T')[0];
    
    const bookingsForPreAppointmentReminder = await db
      .select({
        booking: bookings,
        customer: customers,
        barber: barbers,
        service: services,
      })
      .from(bookings)
      .leftJoin(customers, eq(bookings.customerId, customers.id))
      .leftJoin(barbers, eq(bookings.barberId, barbers.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .where(
        and(
          eq(bookings.bookingDate, todayStr),
          or(
            eq(bookings.status, 'pending'),
            eq(bookings.status, 'confirmed')
          ),
          eq(bookings.preAppointmentReminderSent, false)
        )
      );

    for (const record of bookingsForPreAppointmentReminder) {
      const { booking, customer, barber, service } = record;

      if (!customer || !barber || !service) {
        results.preAppointmentReminders.failed++;
        results.preAppointmentReminders.errors.push(`Missing data for booking ID ${booking.id}`);
        continue;
      }

      // Parse booking time and check if it's within 2 hours
      const [hours, minutes] = booking.bookingTime.split(':').map(Number);
      const appointmentTime = new Date(booking.bookingDate);
      appointmentTime.setHours(hours, minutes, 0, 0);

      // Check if appointment is within the next 2 hours
      if (appointmentTime <= twoHoursLater && appointmentTime > now) {
        if (!validatePhoneNumber(customer.phone)) {
          results.preAppointmentReminders.failed++;
          results.preAppointmentReminders.errors.push(`Invalid phone for booking ID ${booking.id}`);
          continue;
        }

        const success = await sendWhatsAppMessage({
          to: customer.phone,
          type: 'pre_appointment_reminder',
          bookingDetails: {
            customerName: customer.name,
            barberName: barber.name,
            serviceName: service.name,
            date: booking.bookingDate,
            time: booking.bookingTime,
            price: service.price,
          },
        });

        if (success) {
          await db
            .update(bookings)
            .set({ 
              preAppointmentReminderSent: true,
              preAppointmentReminderSentAt: new Date().toISOString()
            })
            .where(eq(bookings.id, booking.id));
          results.preAppointmentReminders.sent++;
        } else {
          results.preAppointmentReminders.failed++;
          results.preAppointmentReminders.errors.push(`Failed to send pre-appointment reminder for booking ID ${booking.id}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Reminders processed successfully',
      results: {
        confirmationReminders: {
          total: bookingsForConfirmationReminder.length,
          sent: results.confirmationReminders.sent,
          failed: results.confirmationReminders.failed,
          errors: results.confirmationReminders.errors,
        },
        preAppointmentReminders: {
          total: bookingsForPreAppointmentReminder.length,
          sent: results.preAppointmentReminders.sent,
          failed: results.preAppointmentReminders.failed,
          errors: results.preAppointmentReminders.errors,
        },
      },
    });
  } catch (error) {
    console.error('Error sending reminders:', error);
    return NextResponse.json(
      { error: 'Failed to send reminders' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Preview endpoint - shows which bookings would receive reminders
  try {
    const now = new Date();
    const fiveMinutesAgo = new Date();
    fiveMinutesAgo.setMinutes(fiveMinutesAgo.getMinutes() - 5);
    const fiveMinutesAgoStr = fiveMinutesAgo.toISOString();
    
    const twoHoursLater = new Date();
    twoHoursLater.setHours(twoHoursLater.getHours() + 2);
    const todayStr = now.toISOString().split('T')[0];

    // Bookings needing confirmation reminder
    const confirmationReminderBookings = await db
      .select({
        id: bookings.id,
        bookingDate: bookings.bookingDate,
        bookingTime: bookings.bookingTime,
        createdAt: bookings.createdAt,
        confirmationReminderSent: bookings.confirmationReminderSent,
        customerName: customers.name,
        customerPhone: customers.phone,
        barberName: barbers.name,
        serviceName: services.name,
      })
      .from(bookings)
      .leftJoin(customers, eq(bookings.customerId, customers.id))
      .leftJoin(barbers, eq(bookings.barberId, barbers.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .where(
        and(
          or(
            eq(bookings.status, 'pending'),
            eq(bookings.status, 'confirmed')
          ),
          eq(bookings.confirmationReminderSent, false),
          lte(bookings.createdAt, fiveMinutesAgoStr)
        )
      );

    // Bookings needing pre-appointment reminder
    const preAppointmentReminderBookings = await db
      .select({
        id: bookings.id,
        bookingDate: bookings.bookingDate,
        bookingTime: bookings.bookingTime,
        preAppointmentReminderSent: bookings.preAppointmentReminderSent,
        customerName: customers.name,
        customerPhone: customers.phone,
        barberName: barbers.name,
        serviceName: services.name,
      })
      .from(bookings)
      .leftJoin(customers, eq(bookings.customerId, customers.id))
      .leftJoin(barbers, eq(bookings.barberId, barbers.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .where(
        and(
          eq(bookings.bookingDate, todayStr),
          or(
            eq(bookings.status, 'pending'),
            eq(bookings.status, 'confirmed')
          ),
          eq(bookings.preAppointmentReminderSent, false)
        )
      );

    // Filter pre-appointment bookings to only those within 2 hours
    const filteredPreAppointment = preAppointmentReminderBookings.filter(booking => {
      const [hours, minutes] = booking.bookingTime.split(':').map(Number);
      const appointmentTime = new Date(booking.bookingDate);
      appointmentTime.setHours(hours, minutes, 0, 0);
      return appointmentTime <= twoHoursLater && appointmentTime > now;
    });

    return NextResponse.json({
      confirmationReminders: {
        count: confirmationReminderBookings.length,
        bookings: confirmationReminderBookings,
      },
      preAppointmentReminders: {
        count: filteredPreAppointment.length,
        bookings: filteredPreAppointment,
      },
    });
  } catch (error) {
    console.error('Error fetching upcoming reminders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch upcoming reminders' },
      { status: 500 }
    );
  }
}