"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  Loader2, 
  Search,
  ArrowLeft,
  Edit,
  TrendingUp,
  LogOut
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

type Customer = {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  createdAt: string;
  totalBookings?: number;
  completedBookings?: number;
  upcomingBookings?: number;
};

type CustomerBooking = {
  id: number;
  bookingDate: string;
  bookingTime: string;
  status: string;
  notes: string | null;
  reminderSent: boolean | null;
  createdAt: string;
  barber: {
    id: number;
    name: string;
  };
  service: {
    id: number;
    name: string;
    price: number;
    durationMinutes: number;
  };
};

type CustomerDetails = {
  customer: Customer;
  bookings: CustomerBooking[];
};

export default function CustomersPage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDetails | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editNotes, setEditNotes] = useState("");

  // Protect route
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/admin/login");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    filterCustomers();
  }, [searchTerm, customers]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/customers');
      const data = await res.json();
      setCustomers(data);
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const filterCustomers = () => {
    if (!searchTerm) {
      setFilteredCustomers(customers);
      return;
    }

    const filtered = customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm) ||
        customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCustomers(filtered);
  };

  const fetchCustomerDetails = async (customerId: number) => {
    setLoadingDetails(true);
    try {
      const res = await fetch(`/api/customers?id=${customerId}`);
      const data = await res.json();
      setSelectedCustomer(data);
      setDialogOpen(true);
    } catch (error) {
      console.error('Error fetching customer details:', error);
      toast.error('Error al cargar detalles del cliente');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleEditCustomer = () => {
    if (selectedCustomer) {
      setEditName(selectedCustomer.customer.name);
      setEditPhone(selectedCustomer.customer.phone);
      setEditEmail(selectedCustomer.customer.email || "");
      setEditNotes(selectedCustomer.customer.notes || "");
      setEditDialogOpen(true);
    }
  };

  const updateCustomer = async () => {
    if (!selectedCustomer) return;

    setUpdating(true);
    try {
      const res = await fetch('/api/customers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedCustomer.customer.id,
          name: editName,
          phone: editPhone,
          email: editEmail || null,
          notes: editNotes || null,
        }),
      });

      if (res.ok) {
        toast.success('Cliente actualizado exitosamente');
        setEditDialogOpen(false);
        fetchCustomers();
        fetchCustomerDetails(selectedCustomer.customer.id);
      } else {
        toast.error('Error al actualizar cliente');
      }
    } catch (error) {
      console.error('Error updating customer:', error);
      toast.error('Error al actualizar cliente');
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

  const calculateTotalSpent = (bookings: CustomerBooking[]) => {
    return bookings
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + b.service.price, 0);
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
              <h1 className="text-4xl font-bold">Gestión de Clientes</h1>
              <p className="text-muted-foreground mt-2">Base de datos de clientes y su historial</p>
            </div>
            <div className="flex gap-4 items-center">
              <div className="text-right mr-4">
                <p className="text-sm text-muted-foreground">Administrador</p>
                <p className="font-semibold">{session.user.name}</p>
              </div>
              <Link href="/admin">
                <Button variant="outline">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Volver al Dashboard
                </Button>
              </Link>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Clientes</p>
                <p className="text-3xl font-bold">{customers.length}</p>
              </div>
              <User className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Clientes Activos</p>
                <p className="text-3xl font-bold">
                  {customers.filter(c => (c.upcomingBookings || 0) > 0).length}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Citas</p>
                <p className="text-3xl font-bold">
                  {customers.reduce((sum, c) => sum + (c.totalBookings || 0), 0)}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>
        </div>

        {/* Search */}
        <Card className="p-6 mb-8">
          <div className="flex items-center gap-4">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, teléfono o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </Card>

        {/* Customers Table */}
        <Card>
          <div className="p-6">
            <h2 className="text-2xl font-semibold mb-6">Clientes ({filteredCustomers.length})</h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {searchTerm ? "No se encontraron clientes" : "No hay clientes registrados"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Contacto</TableHead>
                      <TableHead>Total Citas</TableHead>
                      <TableHead>Completadas</TableHead>
                      <TableHead>Próximas</TableHead>
                      <TableHead>Registro</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCustomers.map((customer) => (
                      <TableRow key={customer.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="flex items-center gap-2 text-sm">
                              <Phone className="h-3 w-3" />
                              {customer.phone}
                            </p>
                            {customer.email && (
                              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                {customer.email}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{customer.totalBookings || 0}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-green-600">{customer.completedBookings || 0}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-blue-600">{customer.upcomingBookings || 0}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(customer.createdAt).toLocaleDateString('es-PE', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => fetchCustomerDetails(customer.id)}
                            disabled={loadingDetails}
                          >
                            Ver Historial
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

        {/* Customer Details Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Historial del Cliente</span>
                <Button size="sm" variant="outline" onClick={handleEditCustomer}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </Button>
              </DialogTitle>
              <DialogDescription>
                Revisa el historial completo de citas y preferencias
              </DialogDescription>
            </DialogHeader>

            {selectedCustomer && (
              <div className="space-y-6">
                {/* Customer Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="p-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Información Personal
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p><strong>Nombre:</strong> {selectedCustomer.customer.name}</p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        {selectedCustomer.customer.phone}
                      </p>
                      {selectedCustomer.customer.email && (
                        <p className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          {selectedCustomer.customer.email}
                        </p>
                      )}
                      <p className="text-muted-foreground">
                        <strong>Cliente desde:</strong>{" "}
                        {new Date(selectedCustomer.customer.createdAt).toLocaleDateString('es-PE', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h3 className="font-semibold mb-3">Estadísticas</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Total de Citas:</span>
                        <Badge variant="outline">{selectedCustomer.bookings.length}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Completadas:</span>
                        <Badge className="bg-green-600">
                          {selectedCustomer.bookings.filter(b => b.status === 'completed').length}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Próximas:</span>
                        <Badge className="bg-blue-600">
                          {selectedCustomer.bookings.filter(b => b.status === 'confirmed' || b.status === 'pending').length}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Total Gastado:</span>
                        <span className="text-lg font-bold text-accent">
                          S/ {calculateTotalSpent(selectedCustomer.bookings)}
                        </span>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Notes */}
                {selectedCustomer.customer.notes && (
                  <Card className="p-4">
                    <h3 className="font-semibold mb-2">Notas / Preferencias</h3>
                    <p className="text-sm text-muted-foreground">{selectedCustomer.customer.notes}</p>
                  </Card>
                )}

                {/* Booking History */}
                <div>
                  <h3 className="text-xl font-semibold mb-4">Historial de Citas</h3>
                  {selectedCustomer.bookings.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      Este cliente no tiene citas registradas
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedCustomer.bookings.map((booking) => (
                        <Card key={booking.id} className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-3">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">
                                  {new Date(booking.bookingDate).toLocaleDateString('es-PE', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </span>
                                <Clock className="h-4 w-4 text-muted-foreground ml-2" />
                                <span>{booking.bookingTime}</span>
                              </div>
                              <div className="flex items-center gap-4 text-sm">
                                <span><strong>Barbero:</strong> {booking.barber.name}</span>
                                <span><strong>Servicio:</strong> {booking.service.name}</span>
                                <span className="text-accent font-bold">S/ {booking.service.price}</span>
                              </div>
                              {booking.notes && (
                                <p className="text-sm text-muted-foreground">
                                  <strong>Notas:</strong> {booking.notes}
                                </p>
                              )}
                            </div>
                            <div className="ml-4">
                              {getStatusBadge(booking.status)}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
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

        {/* Edit Customer Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Cliente</DialogTitle>
              <DialogDescription>
                Actualiza la información del cliente
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Nombre Completo</Label>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Teléfono / WhatsApp</Label>
                <Input
                  id="edit-phone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="edit-notes">Notas / Preferencias</Label>
                <Textarea
                  id="edit-notes"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={updateCustomer} disabled={updating}>
                {updating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  'Guardar Cambios'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}