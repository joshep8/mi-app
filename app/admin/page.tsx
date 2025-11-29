"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Calendar, Filter, Loader2, Phone, Mail, User, Clock, Scissors, CheckCircle2, XCircle, AlertCircle, LogOut } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

type BookingWithDetails = {
  id: number;
  bookingDate: string;
  bookingTime: string;
  status: string;
  notes: string | null;
  reminderSent: boolean | null;
  createdAt: string;
  customer: {
    id: number;
    name: string;
    phone: string;
    email: string | null;
  };
  barber: {
    id: number;
    name: string;
    photoUrl: string | null;
  };
  service: {
    id: number;
    name: string;
    price: number;
    durationMinutes: number;
  };
};

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();

  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Protect route
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/admin/login");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [statusFilter, startDate, endDate, bookings]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const res = await fetch(`/api/admin/bookings?${params.toString()}`);
      const data = await res.json();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Error al cargar las reservas');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...bookings];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === statusFilter);
    }

    if (startDate) {
      filtered = filtered.filter(b => b.bookingDate >= startDate);
    }

    if (endDate) {
      filtered = filtered.filter(b => b.bookingDate <= endDate);
    }

    setFilteredBookings(filtered);
  };

  const updateBookingStatus = async (bookingId: number, newStatus: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        toast.success('Estado actualizado exitosamente');
        fetchBookings();
        setDialogOpen(false);
      } else {
        toast.error('Error al actualizar el estado');
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Error al actualizar el estado');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "Pendiente", variant: "secondary" },
      confirmed: { label: "Confirmado", variant: "default" },
      completed: { label: "Completado", variant: "outline" },
      cancelled: { label: "Cancelado", variant: "destructive" },
      no_show: { label: "No Asistió", variant: "destructive" },
    };

    const config = statusConfig[status] || { label: status, variant: "outline" };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'cancelled':
      case 'no_show':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Clock className="h-5 w-5 text-blue-600" />;
    }
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled' || b.status === 'no_show').length,
  };

  const handleSignOut = async () => {
    const { error } = await authClient.signOut();
    if (error?.code) {
      toast.error("Error al cerrar sesión");
    } else {
      localStorage.removeItem("bearer_token");
      refetch();
      router.push("/admin/login");
      toast.success("Sesión cerrada exitosamente");
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!session?.user) return null;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-4xl font-bold">Panel de Administración</h1>
              <p className="text-muted-foreground mt-2">Lima Barber Club - Gestión de Reservas</p>
            </div>
            <div className="flex gap-4 items-center">
              <div className="text-right mr-4">
                <p className="text-sm text-muted-foreground">Administrador</p>
                <p className="font-semibold">{session.user.name}</p>
              </div>
              <Link href="/">
                <Button variant="outline">Ir al Inicio</Button>
              </Link>
              <Link href="/customers">
                <Button variant="outline">
                  <User className="mr-2 h-4 w-4" />
                  Clientes
                </Button>
              </Link>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-3xl font-bold">{stats.total}</p>
              </div>
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>
          <Card className="p-6 border-yellow-200 dark:border-yellow-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pendientes</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-600" />
            </div>
          </Card>
          <Card className="p-6 border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Confirmados</p>
                <p className="text-3xl font-bold text-green-600">{stats.confirmed}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </Card>
          <Card className="p-6 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completados</p>
                <p className="text-3xl font-bold text-blue-600">{stats.completed}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-blue-600" />
            </div>
          </Card>
          <Card className="p-6 border-red-200 dark:border-red-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Cancelados</p>
                <p className="text-3xl font-bold text-red-600">{stats.cancelled}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5" />
            <h2 className="text-xl font-semibold">Filtros</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="status-filter">Estado</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger id="status-filter">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="confirmed">Confirmado</SelectItem>
                  <SelectItem value="completed">Completado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                  <SelectItem value="no_show">No Asistió</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="start-date">Fecha Inicio</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="end-date">Fecha Fin</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button 
                onClick={() => {
                  setStatusFilter('all');
                  setStartDate('');
                  setEndDate('');
                }}
                variant="outline"
                className="w-full"
              >
                Limpiar Filtros
              </Button>
            </div>
          </div>
        </Card>

        {/* Bookings Table */}
        <Card>
          <div className="p-6">
            <h2 className="text-2xl font-semibold mb-6">Reservas ({filteredBookings.length})</h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No se encontraron reservas
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Hora</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Barbero</TableHead>
                      <TableHead>Servicio</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((booking) => (
                      <TableRow key={booking.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell>
                          {new Date(booking.bookingDate).toLocaleDateString('es-PE', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </TableCell>
                        <TableCell className="font-medium">{booking.bookingTime}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{booking.customer.name}</p>
                            <p className="text-sm text-muted-foreground">{booking.customer.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>{booking.barber.name}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{booking.service.name}</p>
                            <p className="text-sm text-muted-foreground">{booking.service.durationMinutes} min</p>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
                        <TableCell className="font-semibold">S/ {booking.service.price}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setDialogOpen(true);
                            }}
                          >
                            Ver Detalles
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </Card>

        {/* Booking Details Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Detalles de la Reserva #{selectedBooking?.id}</DialogTitle>
              <DialogDescription>
                Gestiona el estado y revisa los detalles completos
              </DialogDescription>
            </DialogHeader>

            {selectedBooking && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Información del Cliente
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p><strong>Nombre:</strong> {selectedBooking.customer.name}</p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        {selectedBooking.customer.phone}
                      </p>
                      {selectedBooking.customer.email && (
                        <p className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          {selectedBooking.customer.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Detalles de la Cita
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p><strong>Fecha:</strong> {new Date(selectedBooking.bookingDate).toLocaleDateString('es-PE', { 
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}</p>
                      <p><strong>Hora:</strong> {selectedBooking.bookingTime}</p>
                      <p><strong>Barbero:</strong> {selectedBooking.barber.name}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Scissors className="h-4 w-4" />
                    Servicio
                  </h3>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-lg">{selectedBooking.service.name}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          <Clock className="h-4 w-4 inline mr-1" />
                          {selectedBooking.service.durationMinutes} minutos
                        </p>
                      </div>
                      <p className="text-2xl font-bold text-accent">S/ {selectedBooking.service.price}</p>
                    </div>
                  </div>
                </div>

                {selectedBooking.notes && (
                  <div>
                    <h3 className="font-semibold mb-2">Notas</h3>
                    <p className="text-sm bg-muted p-3 rounded">{selectedBooking.notes}</p>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold mb-3">Cambiar Estado</h3>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      variant={selectedBooking.status === 'confirmed' ? 'default' : 'outline'}
                      onClick={() => updateBookingStatus(selectedBooking.id, 'confirmed')}
                      disabled={updating}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Confirmar
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedBooking.status === 'completed' ? 'default' : 'outline'}
                      onClick={() => updateBookingStatus(selectedBooking.id, 'completed')}
                      disabled={updating}
                    >
                      Completado
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedBooking.status === 'cancelled' ? 'destructive' : 'outline'}
                      onClick={() => updateBookingStatus(selectedBooking.id, 'cancelled')}
                      disabled={updating}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Cancelar
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedBooking.status === 'no_show' ? 'destructive' : 'outline'}
                      onClick={() => updateBookingStatus(selectedBooking.id, 'no_show')}
                      disabled={updating}
                    >
                      No Asistió
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}