# 📱 Sistema de Recordatorios WhatsApp - Lima Barber Club

## 🎯 Tipos de Recordatorios

El sistema envía **3 mensajes automáticos** por WhatsApp:

### 1️⃣ Confirmación Inmediata (al reservar)
- **Cuándo:** Inmediatamente después de crear la reserva
- **Mensaje:** Confirmación de que la cita fue creada exitosamente
- **Incluye:** Fecha, hora, barbero, servicio, precio, dirección

### 2️⃣ Recordatorio de Confirmación
- **Cuándo:** **5 minutos** después de confirmar la reserva
- **Propósito:** Reforzar que la cita está agendada
- **Mensaje:** Confirmación con todos los detalles de la cita

### 3️⃣ Recordatorio Pre-Cita
- **Cuándo:** **2 horas** antes de la cita
- **Propósito:** Recordatorio urgente de que la cita es hoy
- **Mensaje:** Alerta para que el cliente no olvide su cita

---

## ⚙️ Configuración del Cron Job

Para que los recordatorios funcionen automáticamente, necesitas ejecutar `/api/whatsapp/reminders` cada **5 minutos**.

### Opción 1: Vercel Cron (Recomendado)

Crea o actualiza `vercel.json` en la raíz del proyecto:

```json
{
  "crons": [{
    "path": "/api/whatsapp/reminders",
    "schedule": "*/5 * * * *"
  }]
}
```

**Frecuencia:** Cada 5 minutos
**Nota:** Disponible solo en planes Vercel Pro y superiores

### Opción 2: Servicio Externo (Gratis)

Usa [cron-job.org](https://cron-job.org) o [EasyCron](https://www.easycron.com/):

- **URL:** `https://tu-dominio.vercel.app/api/whatsapp/reminders`
- **Método:** POST
- **Frecuencia:** Cada 5 minutos (`*/5 * * * *`)

---

## 📊 Flujo de Recordatorios

```
Cliente reserva cita
        ↓
✅ Confirmación inmediata (al instante)
        ↓
⏰ Espera 5 minutos
        ↓
✅ Recordatorio de confirmación (5 min después)
        ↓
⏰ Espera hasta 2 horas antes de la cita
        ↓
✅ Recordatorio pre-cita (2h antes)
        ↓
✂️ Cliente asiste a la cita
```

---

## 🔍 Verificar Recordatorios Pendientes

Para ver qué reservas recibirán recordatorios en la próxima ejecución:

```bash
GET /api/whatsapp/reminders
```

Respuesta:
```json
{
  "confirmationReminders": {
    "count": 2,
    "bookings": [...]
  },
  "preAppointmentReminders": {
    "count": 1,
    "bookings": [...]
  }
}
```

---

## 📝 Base de Datos

Campos en la tabla `bookings`:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `confirmation_reminder_sent` | BOOLEAN | Si se envió el recordatorio de confirmación (5 min) |
| `confirmation_reminder_sent_at` | TEXT | Fecha/hora del envío |
| `pre_appointment_reminder_sent` | BOOLEAN | Si se envió el recordatorio pre-cita (2h antes) |
| `pre_appointment_reminder_sent_at` | TEXT | Fecha/hora del envío |

---

## 🎯 Mejores Prácticas

✅ **Cron cada 5 minutos:** Para que el recordatorio de confirmación se envíe rápido
✅ **Mensajes personalizados:** Incluyen nombre del cliente y detalles de la cita
✅ **No duplicar:** El sistema verifica que no se envíen recordatorios repetidos
✅ **Manejo de errores:** Registra fallos sin detener el proceso

---

## 🚀 Activar el Sistema

1. Asegúrate de tener configuradas las credenciales de Twilio en `.env`
2. Configura el cron job (Vercel o servicio externo)
3. ¡Listo! Los recordatorios se enviarán automáticamente

---

Para más detalles técnicos, consulta `WHATSAPP_SETUP.md`.