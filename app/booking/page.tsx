"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clock, User, Scissors, Calendar as CalendarIcon, CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

type Barber = {
  id: number;
  name: string;
  photoUrl: string | null;
  specialties: string | null;
  available: boolean | null;
};

type Service = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  durationMinutes: number;
};

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<number | null>(null);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);

  // Customer form data
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");

  // Fetch barbers and services
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [barbersRes, servicesRes] = await Promise.all([
          fetch('/api/barbers'),
          fetch('/api/services')
        ]);
        const barbersData = await barbersRes.json();
        const servicesData = await servicesRes.json();
        setBarbers(barbersData);
        setServices(servicesData);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Error al cargar datos');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fetch available slots when date and barber are selected
  useEffect(() => {
    if (selectedDate && selectedBarber) {
      const fetchSlots = async () => {
        setLoading(true);
        try {
          const dateStr = selectedDate.toISOString().split('T')[0];
          const res = await fetch(`/api/bookings/available-slots?date=${dateStr}&barberId=${selectedBarber}`);
          const data = await res.json();
          setAvailableSlots(data.availableSlots);
        } catch (error) {
          console.error('Error fetching slots:', error);
          toast.error('Error al cargar horarios disponibles');
        } finally {
          setLoading(false);
        }
      };
      fetchSlots();
    }
  }, [selectedDate, selectedBarber]);

  const handleSubmit = async () => {
    if (!customerName || !customerPhone || !selectedBarber || !selectedService || !selectedDate || !selectedTime) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }

    setSubmitting(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          customerNotes,
          barberId: selectedBarber,
          serviceId: selectedService,
          bookingDate: dateStr,
          bookingTime: selectedTime,
          notes: customerNotes,
        }),
      });

      if (res.ok) {
        setBookingComplete(true);
        toast.success('¡Reserva creada exitosamente!');
      } else {
        toast.error('Error al crear la reserva');
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      toast.error('Error al crear la reserva');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedBarberData = barbers.find(b => b.id === selectedBarber);
  const selectedServiceData = services.find(s => s.id === selectedService);

  // Disable past dates
  const disabledDays = { before: new Date() };

  if (bookingComplete) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-4">¡Reserva Confirmada!</h2>
          <p className="text-muted-foreground mb-6">
            Tu cita ha sido reservada exitosamente. Recibirás una confirmación por WhatsApp al número {customerPhone}.
          </p>
          <div className="bg-muted p-4 rounded-lg mb-6 text-left">
            <p className="mb-2"><strong>Barbero:</strong> {selectedBarberData?.name}</p>
            <p className="mb-2"><strong>Servicio:</strong> {selectedServiceData?.name}</p>
            <p className="mb-2"><strong>Fecha:</strong> {selectedDate?.toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p><strong>Hora:</strong> {selectedTime}</p>
          </div>
          <Link href="/">
            <Button className="w-full">Volver al Inicio</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
          </Link>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Reserva tu Cita</h1>
          <p className="text-muted-foreground">Completa los siguientes pasos para agendar tu visita</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-12">
          <div className="flex items-center space-x-4">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  step >= s ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
                }`}>
                  {s}
                </div>
                {s < 4 && <div className={`w-12 h-1 mx-2 ${step > s ? 'bg-accent' : 'bg-muted'}`} />}
              </div>
            ))}
          </div>
        </div>

        {loading && step <= 2 ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          </div>
        ) : (
          <div>
            {/* Step 1: Select Service */}
            {step === 1 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Scissors className="h-6 w-6" />
                  Selecciona un Servicio
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {services.map((service) => (
                    <Card
                      key={service.id}
                      className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                        selectedService === service.id ? 'ring-2 ring-accent' : ''
                      }`}
                      onClick={() => setSelectedService(service.id)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-xl font-semibold">{service.name}</h3>
                        <Badge className="bg-accent">${service.price}</Badge>
                      </div>
                      <p className="text-muted-foreground text-sm mb-3">{service.description}</p>
                      <p className="text-sm flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {service.durationMinutes} minutos
                      </p>
                    </Card>
                  ))}
                </div>
                <div className="flex justify-end mt-8">
                  <Button 
                    onClick={() => setStep(2)} 
                    disabled={!selectedService}
                    className="bg-accent hover:bg-accent/90"
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Select Barber */}
            {step === 2 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <User className="h-6 w-6" />
                  Selecciona un Barbero
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {barbers.map((barber) => (
                    <Card
                      key={barber.id}
                      className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                        selectedBarber === barber.id ? 'ring-2 ring-accent' : ''
                      }`}
                      onClick={() => setSelectedBarber(barber.id)}
                    >
                      <div className="flex flex-col items-center text-center">
                        <Avatar className="h-24 w-24 mb-4">
                          <AvatarImage src={barber.photoUrl || undefined} />
                          <AvatarFallback>{barber.name[0]}</AvatarFallback>
                        </Avatar>
                        <h3 className="text-xl font-semibold mb-2">{barber.name}</h3>
                        <p className="text-sm text-muted-foreground">{barber.specialties}</p>
                      </div>
                    </Card>
                  ))}
                </div>
                <div className="flex justify-between mt-8">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Atrás
                  </Button>
                  <Button 
                    onClick={() => setStep(3)} 
                    disabled={!selectedBarber}
                    className="bg-accent hover:bg-accent/90"
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Select Date & Time */}
            {step === 3 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <CalendarIcon className="h-6 w-6" />
                  Selecciona Fecha y Hora
                </h2>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <Label className="mb-4 block">Fecha</Label>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={disabledDays}
                      className="rounded-md border"
                    />
                  </div>
                  <div>
                    <Label className="mb-4 block">Hora Disponible</Label>
                    {!selectedDate ? (
                      <p className="text-muted-foreground">Selecciona una fecha primero</p>
                    ) : loading ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-accent" />
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <p className="text-muted-foreground">No hay horarios disponibles para esta fecha</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                        {availableSlots.map((slot) => (
                          <Button
                            key={slot}
                            variant={selectedTime === slot ? "default" : "outline"}
                            className={selectedTime === slot ? "bg-accent hover:bg-accent/90" : ""}
                            onClick={() => setSelectedTime(slot)}
                          >
                            {slot}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-between mt-8">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    Atrás
                  </Button>
                  <Button 
                    onClick={() => setStep(4)} 
                    disabled={!selectedDate || !selectedTime}
                    className="bg-accent hover:bg-accent/90"
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}

            {/* Step 4: Customer Information */}
            {step === 4 && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Información del Cliente</h2>
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="name">Nombre Completo *</Label>
                      <Input
                        id="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Juan Pérez"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Teléfono / WhatsApp *</Label>
                      <Input
                        id="phone"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+51 987 654 321"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email (Opcional)</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="juan@ejemplo.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="notes">Notas / Preferencias (Opcional)</Label>
                      <Textarea
                        id="notes"
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                        placeholder="Ej: Corte fade, estilo clásico, etc."
                        rows={4}
                      />
                    </div>
                  </div>

                  <div>
                    <Card className="p-6 bg-muted/50">
                      <h3 className="text-xl font-semibold mb-4">Resumen de tu Reserva</h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Servicio</p>
                          <p className="font-semibold">{selectedServiceData?.name}</p>
                          <p className="text-accent font-bold">${selectedServiceData?.price}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Barbero</p>
                          <p className="font-semibold">{selectedBarberData?.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Fecha</p>
                          <p className="font-semibold">
                            {selectedDate?.toLocaleDateString('es-PE', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Hora</p>
                          <p className="font-semibold">{selectedTime}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Duración</p>
                          <p className="font-semibold">{selectedServiceData?.durationMinutes} minutos</p>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <Button variant="outline" onClick={() => setStep(3)}>
                    Atrás
                  </Button>
                  <Button 
                    onClick={handleSubmit}
                    disabled={!customerName || !customerPhone || submitting}
                    className="bg-accent hover:bg-accent/90"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Procesando...
                      </>
                    ) : (
                      'Confirmar Reserva'
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
