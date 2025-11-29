# 📱 WhatsApp Integration Setup - Lima Barber Club

## 🎯 Sistema de Recordatorios Automáticos

Este sistema envía **3 tipos de mensajes** por WhatsApp:

1. **Confirmación inmediata** - Al crear la reserva (instantáneo)
2. **Recordatorio de confirmación** - **5 minutos** después de reservar
3. **Recordatorio pre-cita** - **2 horas** antes de la cita

---

## 📋 Requisitos Previos

### 1. Twilio Account Setup
You need a Twilio account with WhatsApp messaging enabled.

**Steps:**
1. Go to [Twilio Console](https://console.twilio.com/)
2. Sign up or log in to your account
3. Navigate to **Messaging** → **Try it out** → **Send a WhatsApp message**
4. Follow the sandbox setup or upgrade to a production WhatsApp Business API

### 2. Required Credentials
You'll need three environment variables:

- `TWILIO_ACCOUNT_SID` - Your Twilio Account SID (found in Console Dashboard)
- `TWILIO_AUTH_TOKEN` - Your Twilio Auth Token (found in Console Dashboard)
- `TWILIO_WHATSAPP_FROM` - Your Twilio WhatsApp number (format: `whatsapp:+14155238886`)

## Environment Variables

Add these to your `.env` file:

```env
# WhatsApp Integration (Twilio)
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

## Features

### 1. Automatic Booking Confirmations
When a customer creates a booking through `/booking`, they automatically receive a WhatsApp confirmation with:
- Booking details (date, time, barber, service)
- Location information
- Price and duration
- Instructions to arrive early

### 2. Manual WhatsApp Messages
Admins can manually send WhatsApp messages from the admin dashboard:

**API Endpoint:** `POST /api/whatsapp/send`

```json
{
  "bookingId": 123,
  "messageType": "confirmation" | "reminder" | "cancellation" | "status_update"
}
```

### 3. Automated Daily Reminders
Set up a cron job to send reminders 24 hours before appointments:

**API Endpoint:** `POST /api/whatsapp/reminders`

This will:
- Find all confirmed bookings for tomorrow
- Send reminders to customers who haven't received one
- Mark reminders as sent in the database

**Preview upcoming reminders:** `GET /api/whatsapp/reminders`

## Testing

### Sandbox Testing (Free)
1. Join the Twilio WhatsApp Sandbox by sending a code to the sandbox number
2. Test messages will be sent to your personal WhatsApp
3. Format: "join [your-sandbox-code]"

### Production Setup
1. Apply for WhatsApp Business API access through Twilio
2. Get your WhatsApp Business number approved
3. Update `TWILIO_WHATSAPP_FROM` with your production number

## Phone Number Format

All customer phone numbers must be in **E.164 format**:
- ✅ Correct: `+51987654321` (Peru)
- ❌ Incorrect: `987654321`, `051987654321`, `(51) 987-654-321`

The system validates phone numbers before sending messages.

## Cron Job Setup (Optional)

To automate daily reminders, set up a cron job or use a service like:

### Vercel Cron (Recommended for Vercel deployments)
Add to `vercel.json`:

```json
{
  "crons": [{
    "path": "/api/whatsapp/reminders",
    "schedule": "0 18 * * *"
  }]
}
```

This runs daily at 6 PM to send reminders for tomorrow's appointments.

### Alternative: External Cron Service
Use services like:
- **cron-job.org**
- **EasyCron**
- **GitHub Actions**

Configure them to POST to: `https://your-domain.com/api/whatsapp/reminders`

## Message Templates

The system includes Spanish-language templates for:

### Confirmation Message
```
🎉 RESERVA CONFIRMADA - Lima Barber Club

Hola [Customer]! 👋

Tu cita ha sido reservada exitosamente:

📅 Fecha: [Date]
🕐 Hora: [Time]
💈 Barbero: [Barber]
✂️ Servicio: [Service]
💰 Precio: S/ [Price]

📍 Dirección: Av. Principal 123, Miraflores, Lima

⚠️ Por favor llega 5 minutos antes de tu cita.
```

### Reminder Message (24h before)
```
⏰ RECORDATORIO - Lima Barber Club

Hola [Customer]! 

Te recordamos tu cita para mañana:

📅 Fecha: [Date]
🕐 Hora: [Time]
💈 Barbero: [Barber]
✂️ Servicio: [Service]

📍 Av. Principal 123, Miraflores, Lima
```

## Troubleshooting

### Messages Not Sending
1. **Check credentials** - Verify TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN
2. **Phone format** - Ensure numbers are in E.164 format (+51...)
3. **Sandbox joined** - In testing, customer must have joined sandbox
4. **Check logs** - Review server logs for Twilio API errors

### Common Errors
- `21608: Unverified number` - Customer hasn't joined sandbox (testing only)
- `21211: Invalid 'To' Phone Number` - Phone not in E.164 format
- `20003: Authentication Error` - Invalid credentials

## Cost Estimate (Twilio Pricing)
- WhatsApp messages: ~$0.005 - $0.01 per message
- Monthly base: Starting at $0 (pay-as-you-go)
- 100 bookings/month = ~$1-2 in messaging costs

## Support
For Twilio support: https://support.twilio.com/

---

## 📨 Tipos de Mensajes WhatsApp

El sistema envía automáticamente estos mensajes:

### 1. **Confirmación Inmediata** (al crear reserva)
```
🎉 RESERVA CONFIRMADA - Lima Barber Club

Hola [Nombre]!
Tu cita ha sido reservada exitosamente:
📅 Fecha: [fecha]
🕐 Hora: [hora]
💈 Barbero: [barbero]
✂️ Servicio: [servicio]
💰 Precio: S/ [precio]
```

### 2. **Recordatorio de Confirmación** (2 horas después de reservar) ✨ NUEVO
```
✅ CONFIRMACIÓN DE RESERVA - Lima Barber Club

Hola [Nombre]!
Te recordamos que tu cita ha sido confirmada:
📅 Fecha: [fecha]
🕐 Hora: [hora]
💈 Barbero: [barbero]
✂️ Servicio: [servicio]
💰 Precio: S/ [precio]

Recibirás otro recordatorio 2 horas antes de tu cita.
```

### 3. **Recordatorio Pre-Cita** (2 horas antes de la cita) ✨ NUEVO
```
⏰ RECORDATORIO - Tu cita es en 2 horas

Hola [Nombre]!
¡Tu cita es hoy en 2 horas! ⏱️
📅 Fecha: [fecha]
🕐 Hora: [hora]
💈 Barbero: [barbero]
✂️ Servicio: [servicio]

⚠️ Por favor llega 5 minutos antes.
```

---

## ⚙️ Configuración de Recordatorios Automáticos

### **Opción 1: Cron Job (Recomendado para Producción)**

Configura un servicio de cron job para ejecutar el endpoint cada 30 minutos:

#### **Usando cron-job.org (Gratis):**

1. Ve a [cron-job.org](https://cron-job.org)
2. Crea una cuenta gratuita
3. Crea un nuevo cron job:
   - **URL**: `https://tu-dominio.vercel.app/api/whatsapp/reminders`
   - **Método**: POST
   - **Frecuencia**: Cada 30 minutos
   - **Título**: "Lima Barber Club - Recordatorios WhatsApp"

#### **Usando Vercel Cron Jobs:**

Agrega a tu `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/whatsapp/reminders",
      "schedule": "*/30 * * * *"
    }
  ]
}
```

#### **Usando GitHub Actions:**

Crea `.github/workflows/reminders.yml`:

```yaml
name: Send WhatsApp Reminders
on:
  schedule:
    - cron: '*/30 * * * *'  # Cada 30 minutos
  workflow_dispatch:

jobs:
  send-reminders:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Reminders
        run: |
          curl -X POST https://tu-dominio.vercel.app/api/whatsapp/reminders
```

### **Opción 2: Manual (Para Testing)**

Puedes ejecutar manualmente los recordatorios:

```bash
curl -X POST https://tu-dominio.com/api/whatsapp/reminders
```

### **Preview de Recordatorios Pendientes**

Para ver qué reservas recibirán recordatorios:

```bash
curl https://tu-dominio.com/api/whatsapp/reminders
```

Respuesta:
```json
{
  "confirmationReminders": {
    "count": 3,
    "bookings": [...]
  },
  "preAppointmentReminders": {
    "count": 2,
    "bookings": [...]
  }
}
```

---

## 🗄️ Cambios en Base de Datos

Se agregaron nuevas columnas a la tabla `bookings`:

```sql
-- Recordatorio de confirmación (2h después de reservar)
confirmation_reminder_sent BOOLEAN DEFAULT false
confirmation_reminder_sent_at TEXT

-- Recordatorio pre-cita (2h antes de la cita)
pre_appointment_reminder_sent BOOLEAN DEFAULT false
pre_appointment_reminder_sent_at TEXT

-- Recordatorio antiguo (24h antes - mantener compatibilidad)
reminder_sent BOOLEAN DEFAULT false
```

### Migrar Base de Datos Existente

Si ya tienes reservas, ejecuta:

```bash
npm run db:push
```

Esto agregará las nuevas columnas sin perder datos.

---

## 🔍 Lógica de Recordatorios

### **Recordatorio de Confirmación:**
- ✅ Se envía 2 horas después de crear la reserva
- ✅ Solo si `confirmation_reminder_sent = false`
- ✅ Solo para reservas con estado `pending` o `confirmed`
- ✅ Se marca como enviado después del envío exitoso

### **Recordatorio Pre-Cita:**
- ✅ Se envía cuando faltan exactamente 2 horas para la cita
- ✅ Solo si `pre_appointment_reminder_sent = false`
- ✅ Solo para citas del día actual
- ✅ Solo para reservas con estado `pending` o `confirmed`
- ✅ Calcula el tiempo exacto basándose en `booking_time`

---

## 🧪 Testing del Sistema

### 1. **Probar Recordatorio de Confirmación:**

```bash
# Crear una reserva
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test User",
    "customerPhone": "+51987654321",
    "customerEmail": "test@example.com",
    "barberId": 1,
    "serviceId": 1,
    "bookingDate": "2024-12-25",
    "bookingTime": "14:00"
  }'

# Esperar 2 horas O modificar manualmente created_at en la BD

# Ejecutar recordatorios
curl -X POST http://localhost:3000/api/whatsapp/reminders
```

### 2. **Probar Recordatorio Pre-Cita:**

```bash
# Crear una reserva para HOY con hora en 2 horas
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test User",
    "customerPhone": "+51987654321",
    "customerEmail": "test@example.com",
    "barberId": 1,
    "serviceId": 1,
    "bookingDate": "2024-11-20",
    "bookingTime": "16:00"
  }'

# Ejecutar recordatorios (enviará si falta menos de 2h)
curl -X POST http://localhost:3000/api/whatsapp/reminders
```

---

## 📊 Monitoreo y Logs

El endpoint retorna estadísticas detalladas:

```json
{
  "success": true,
  "message": "Reminders processed successfully",
  "results": {
    "confirmationReminders": {
      "total": 5,
      "sent": 4,
      "failed": 1,
      "errors": ["Invalid phone for booking ID 123"]
    },
    "preAppointmentReminders": {
      "total": 3,
      "sent": 3,
      "failed": 0,
      "errors": []
    }
  }
}
```

---

## ❓ FAQ

### **¿Qué pasa si el cron job se ejecuta cada 10 minutos?**
No hay problema. El sistema verifica que los recordatorios no se hayan enviado antes (`confirmation_reminder_sent`, `pre_appointment_reminder_sent`).

### **¿Se pueden enviar recordatorios duplicados?**
No. Una vez enviado, se marca como `true` en la base de datos y no se vuelve a enviar.

### **¿Qué pasa si Twilio falla?**
El sistema registra el error en `results.errors` pero no marca el recordatorio como enviado, así que se reintentará en la siguiente ejecución.

### **¿Cómo desactivo los recordatorios?**
Simplemente no configures el cron job o elimina la configuración de Vercel/GitHub Actions.

### **¿Puedo cambiar el tiempo de los recordatorios?**
Sí, edita el archivo `src/app/api/whatsapp/reminders/route.ts` y modifica:
```typescript
// Cambiar de 2 horas a 3 horas:
twoHoursAgo.setHours(twoHoursAgo.getHours() - 3);
twoHoursLater.setHours(twoHoursLater.getHours() + 3);
```

---

## 🚀 Recomendaciones

1. **Frecuencia del Cron**: Ejecutar cada 30 minutos es óptimo
2. **Horario Activo**: Configurar solo en horario de atención (9 AM - 8 PM)
3. **Monitoreo**: Revisar los logs periódicamente
4. **Costos Twilio**: Cada mensaje cuesta ~$0.005 USD

---

## 📞 Soporte

Si tienes problemas con WhatsApp o Twilio:
- 📧 Email: soporte@limabarberclub.com
- 📱 WhatsApp: +51 999 999 999
- 🌐 Web: https://www.twilio.com/docs/whatsapp

---

## 📡 API Endpoints

### 1. Enviar Mensaje Directo
```
POST /api/whatsapp/send
```

**Descripción:** Envía un mensaje WhatsApp directamente a un cliente

**Request Body:**
```json
{
  "bookingId": 123,
  "messageType": "confirmation" | "reminder" | "cancellation" | "status_update"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "bookingId": 123,
  "messageType": "confirmation"
}
```

### 2. Sistema de Recordatorios Automáticos
```
POST /api/whatsapp/reminders
```

**Descripción:** Envía recordatorios automáticos:
- **Recordatorio de confirmación:** 5 minutos después de crear la reserva
- **Recordatorio pre-cita:** 2 horas antes de la cita

**Respuesta:**
```json
{
  "success": true,
  "message": "Reminders processed successfully",
  "results": {
    "confirmationReminders": {
      "total": 5,
      "sent": 4,
      "failed": 1,
      "errors": ["Invalid phone for booking ID 123"]
    },
    "preAppointmentReminders": {
      "total": 3,
      "sent": 3,
      "failed": 0,
      "errors": []
    }
  }
}
```

### 3. Vista Previa de Recordatorios
```
GET /api/whatsapp/reminders
```

**Descripción:** Muestra qué reservas recibirán recordatorios en la próxima ejecución.

**Respuesta:**
```json
{
  "confirmationReminders": {
    "count": 2,
    "bookings": [
      {
        "id": 1,
        "customerName": "Juan Pérez",
        "bookingDate": "2024-01-20",
        "bookingTime": "15:00",
        "createdAt": "2024-01-20T10:00:00Z"
      }
    ]
  },
  "preAppointmentReminders": {
    "count": 1,
    "bookings": [
      {
        "id": 2,
        "customerName": "María García",
        "bookingDate": "2024-01-20",
        "bookingTime": "17:00"
      }
    ]
  }
}
```

---

## 📝 Tipos de Mensajes

### Mensaje 1: Confirmación Inmediata
**Se envía:** Al crear la reserva (instantáneo)

```
🎉 *RESERVA CONFIRMADA - Lima Barber Club*

Hola Juan! 👋

Tu cita ha sido reservada exitosamente:

📅 *Fecha:* viernes, 20 de enero de 2024
🕐 *Hora:* 15:00
💈 *Barbero:* Carlos Mendoza
✂️ *Servicio:* Corte + Barba
💰 *Precio:* S/ 45

📍 *Dirección:* Av. Principal 123, Miraflores, Lima

⚠️ Por favor llega 5 minutos antes de tu cita.

Si necesitas cancelar o reprogramar, contáctanos con anticipación.

¡Te esperamos! 💯
```

### Mensaje 2: Recordatorio de Confirmación
**Se envía:** 5 minutos después de confirmar la reserva

```
✅ *CONFIRMACIÓN DE RESERVA - Lima Barber Club*

Hola Juan! 👋

Te recordamos que tu cita ha sido confirmada:

📅 *Fecha:* viernes, 20 de enero de 2024
🕐 *Hora:* 15:00
💈 *Barbero:* Carlos Mendoza
✂️ *Servicio:* Corte + Barba
💰 *Precio:* S/ 45

📍 *Dirección:* Av. Principal 123, Miraflores, Lima

Recibirás otro recordatorio 2 horas antes de tu cita.

¡Nos vemos pronto! 💈✨
```

### Mensaje 3: Recordatorio Pre-Cita
**Se envía:** 2 horas antes de la cita

```
⏰ *RECORDATORIO - Tu cita es en 2 horas*

Hola Juan! 

¡Tu cita es hoy en 2 horas! ⏱️

📅 *Fecha:* viernes, 20 de enero de 2024
🕐 *Hora:* 15:00
💈 *Barbero:* Carlos Mendoza
✂️ *Servicio:* Corte + Barba

📍 Av. Principal 123, Miraflores, Lima

⚠️ Por favor llega 5 minutos antes.

¡Te esperamos! 💈✨
```

---

## ⏰ Configuración del Cron Job

Para que los recordatorios funcionen automáticamente, necesitas ejecutar el endpoint `/api/whatsapp/reminders` cada **5 minutos**.

### Opción 1: Vercel Cron Jobs (Recomendado)

Crea un archivo `vercel.json` en la raíz del proyecto:

```json
{
  "crons": [{
    "path": "/api/whatsapp/reminders",
    "schedule": "*/5 * * * *"
  }]
}
```

**Nota:** Los Cron Jobs de Vercel están disponibles solo en planes **Pro** y superiores.

### Opción 2: Servicios de Cron Externos (Gratis)

#### Usando cron-job.org:
1. Regístrate en [cron-job.org](https://cron-job.org)
2. Crea un nuevo cronjob:
   - **URL:** `https://tu-dominio.vercel.app/api/whatsapp/reminders`
   - **Método:** POST
   - **Intervalo:** Cada 5 minutos
   - **Título:** WhatsApp Reminders - Lima Barber Club

#### Usando EasyCron:
1. Regístrate en [easycron.com](https://www.easycron.com/)
2. Crea un nuevo cron job:
   - **URL:** `https://tu-dominio.vercel.app/api/whatsapp/reminders`
   - **Cron Expression:** `*/5 * * * *`
   - **Request Method:** POST

---

## 🔍 Monitoreo y Logs

### Ver logs en tiempo real (desarrollo):
```bash
bun run dev
```

### Verificar qué recordatorios se enviarán:
```bash
curl https://tu-dominio.vercel.app/api/whatsapp/reminders
```

### Forzar envío de recordatorios (para testing):
```bash
curl -X POST https://tu-dominio.vercel.app/api/whatsapp/reminders
```

---

## 📊 Base de Datos - Tabla `bookings`

Campos relacionados con recordatorios:

```typescript
{
  // Recordatorio de confirmación (5 min después)
  confirmation_reminder_sent: boolean;
  confirmation_reminder_sent_at: string | null;
  
  // Recordatorio pre-cita (2h antes)
  pre_appointment_reminder_sent: boolean;
  pre_appointment_reminder_sent_at: string | null;
}
```

---

## 🐛 Troubleshooting

### Los recordatorios no se envían

1. **Verifica las credenciales de Twilio:**
   ```bash
   # En tu archivo .env
   TWILIO_ACCOUNT_SID=ACxxxxx
   TWILIO_AUTH_TOKEN=xxxxx
   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
   ```

2. **Verifica que el cron job esté activo:**
   - Si usas Vercel Cron, revisa el dashboard de Vercel
   - Si usas servicio externo, verifica el panel de control

3. **Revisa los logs de errores:**
   ```bash
   # En producción (Vercel)
   vercel logs --follow
   ```

4. **Prueba manualmente el endpoint:**
   ```bash
   curl -X POST https://tu-dominio.vercel.app/api/whatsapp/reminders
   ```

### El número de teléfono no es válido

Los números deben estar en formato **E.164**:
- ✅ Correcto: `+51987654321`
- ❌ Incorrecto: `987654321`, `987-654-321`, `(987) 654-321`

---

## 📈 Mejores Prácticas

✅ **Frecuencia del cron:** Ejecutar cada 5 minutos asegura que el recordatorio de confirmación se envíe rápidamente
✅ **Formato de teléfono:** Siempre validar y convertir a formato E.164
✅ **Manejo de errores:** El sistema registra fallos sin detener el proceso
✅ **Costos:** Cada mensaje WhatsApp de Twilio tiene un costo (~$0.005 USD). Con 3 mensajes por reserva, son ~$0.015 USD por cliente

---

## 🚀 Siguiente Paso

Una vez configurado todo, el sistema funcionará automáticamente:

1. Cliente hace una reserva → ✅ Confirmación inmediata
2. Espera 5 minutos → ✅ Recordatorio de confirmación
3. Espera hasta 2 horas antes → ✅ Recordatorio pre-cita

**¡Listo!** Tu sistema de recordatorios está completamente automatizado.

---

Para más información sobre el flujo de recordatorios, consulta `RECORDATORIOS_SISTEMA.md`.