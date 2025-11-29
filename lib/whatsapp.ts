// WhatsApp messaging service using Twilio
// This utility handles sending WhatsApp messages for booking confirmations and reminders

export type WhatsAppMessageType = 'confirmation' | 'reminder' | 'confirmation_reminder' | 'pre_appointment_reminder' | 'cancellation' | 'status_update';

export interface WhatsAppMessage {
  to: string; // Phone number in E.164 format (e.g., +51987654321)
  type: WhatsAppMessageType;
  bookingDetails: {
    customerName: string;
    barberName: string;
    serviceName: string;
    date: string;
    time: string;
    price: number;
  };
}

export async function sendWhatsAppMessage(message: WhatsAppMessage): Promise<boolean> {
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM; // e.g., whatsapp:+14155238886

    if (!accountSid || !authToken || !whatsappFrom) {
      console.error('Twilio credentials not configured');
      return false;
    }

    const messageBody = formatMessage(message);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
        },
        body: new URLSearchParams({
          From: whatsappFrom,
          To: `whatsapp:${message.to}`,
          Body: messageBody,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('Twilio API error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return false;
  }
}

function formatMessage(message: WhatsAppMessage): string {
  const { bookingDetails } = message;
  const formattedDate = new Date(bookingDetails.date).toLocaleDateString('es-PE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  switch (message.type) {
    case 'confirmation':
      return `🎉 *RESERVA CONFIRMADA - Lima Barber Club*

Hola ${bookingDetails.customerName}! 👋

Tu cita ha sido reservada exitosamente:

📅 *Fecha:* ${formattedDate}
🕐 *Hora:* ${bookingDetails.time}
💈 *Barbero:* ${bookingDetails.barberName}
✂️ *Servicio:* ${bookingDetails.serviceName}
💰 *Precio:* S/ ${bookingDetails.price}

📍 *Dirección:* Av. Principal 123, Miraflores, Lima

⚠️ Por favor llega 5 minutos antes de tu cita.

Si necesitas cancelar o reprogramar, contáctanos con anticipación.

¡Te esperamos! 💯`;

    case 'confirmation_reminder':
      return `✅ *CONFIRMACIÓN DE RESERVA - Lima Barber Club*

Hola ${bookingDetails.customerName}! 👋

Te recordamos que tu cita ha sido confirmada:

📅 *Fecha:* ${formattedDate}
🕐 *Hora:* ${bookingDetails.time}
💈 *Barbero:* ${bookingDetails.barberName}
✂️ *Servicio:* ${bookingDetails.serviceName}
💰 *Precio:* S/ ${bookingDetails.price}

📍 *Dirección:* Av. Principal 123, Miraflores, Lima

Recibirás otro recordatorio 2 horas antes de tu cita.

¡Nos vemos pronto! 💈✨`;

    case 'pre_appointment_reminder':
      return `⏰ *RECORDATORIO - Tu cita es en 2 horas*

Hola ${bookingDetails.customerName}! 

¡Tu cita es hoy en 2 horas! ⏱️

📅 *Fecha:* ${formattedDate}
🕐 *Hora:* ${bookingDetails.time}
💈 *Barbero:* ${bookingDetails.barberName}
✂️ *Servicio:* ${bookingDetails.serviceName}

📍 Av. Principal 123, Miraflores, Lima

⚠️ Por favor llega 5 minutos antes.

¡Te esperamos! 💈✨`;

    case 'reminder':
      return `⏰ *RECORDATORIO - Lima Barber Club*

Hola ${bookingDetails.customerName}! 

Te recordamos tu cita para mañana:

📅 *Fecha:* ${formattedDate}
🕐 *Hora:* ${bookingDetails.time}
💈 *Barbero:* ${bookingDetails.barberName}
✂️ *Servicio:* ${bookingDetails.serviceName}

📍 Av. Principal 123, Miraflores, Lima

Nos vemos pronto! 💈✨`;

    case 'cancellation':
      return `❌ *RESERVA CANCELADA - Lima Barber Club*

Hola ${bookingDetails.customerName},

Tu cita ha sido cancelada:

📅 Fecha: ${formattedDate}
🕐 Hora: ${bookingDetails.time}

Si deseas hacer una nueva reserva, visita nuestra web o contáctanos.

¡Esperamos verte pronto! 👋`;

    case 'status_update':
      return `✅ *ACTUALIZACIÓN - Lima Barber Club*

Hola ${bookingDetails.customerName},

El estado de tu cita ha sido actualizado:

📅 *Fecha:* ${formattedDate}
🕐 *Hora:* ${bookingDetails.time}
💈 *Barbero:* ${bookingDetails.barberName}

Para más información, contáctanos.`;

    default:
      return `Mensaje de Lima Barber Club`;
  }
}

export function validatePhoneNumber(phone: string): boolean {
  // Check if phone number is in E.164 format or can be converted
  // Should start with + followed by country code and number
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  return phoneRegex.test(phone);
}