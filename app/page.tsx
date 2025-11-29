"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Scissors, Clock, Users, Calendar, Star, Phone } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1920&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
            Lima Barber Club
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-2xl mx-auto">
            Donde el estilo clásico se encuentra con la técnica moderna
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-white px-8 py-6 text-lg">
                <Calendar className="mr-2 h-5 w-5" />
                Reservar Cita
              </Button>
            </Link>
            <Button
              size="lg"
              className="bg-blue-600 text-white hover:bg-blue-700 px-8 py-6 text-lg"
            >
              <Phone className="mr-2 h-5 w-5" />
              Contactar
            </Button>


          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Nuestros Servicios</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Servicios profesionales de barbería con más de 10 años de experiencia
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Corte Clásico",
                price: "S/ 25",
                duration: "30 min",
                description: "Corte tradicional con tijera y máquina",
                icon: Scissors,
              },
              {
                name: "Corte Moderno",
                price: "S/ 30",
                duration: "40 min",
                description: "Corte actualizado con técnicas modernas y fade",
                icon: Scissors,
              },
              {
                name: "Barba",
                price: "S/ 15",
                duration: "20 min",
                description: "Arreglo y perfilado de barba profesional",
                icon: Scissors,
              },
              {
                name: "Corte + Barba Combo",
                price: "S/ 40",
                duration: "50 min",
                description: "Servicio completo de corte y barba",
                icon: Star,
              },
              {
                name: "Diseño Especial",
                price: "S/ 35",
                duration: "45 min",
                description: "Diseños personalizados y dibujos en cabello",
                icon: Star,
              },
              {
                name: "Afeitado Clásico",
                price: "S/ 20",
                duration: "25 min",
                description: "Afeitado tradicional con navaja y toallas calientes",
                icon: Scissors,
              },
            ].map((service, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <service.icon className="h-10 w-10 text-accent" />
                  <div className="text-right">
                    <p className="text-2xl font-bold text-accent">{service.price}</p>
                    <p className="text-sm text-muted-foreground flex items-center justify-end gap-1">
                      <Clock className="h-4 w-4" />
                      {service.duration}
                    </p>
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-2">{service.name}</h3>
                <p className="text-muted-foreground">{service.description}</p>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/booking">
              <Button size="lg" className="bg-accent hover:bg-accent/90">
                Ver Todos los Servicios y Reservar
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">¿Por Qué Elegirnos?</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: Users,
                title: "Barberos Expertos",
                description: "Equipo profesional con más de 10 años de experiencia en cortes clásicos y modernos",
              },
              {
                icon: Calendar,
                title: "Reservas Fáciles",
                description: "Sistema de reservas en línea con confirmación automática por WhatsApp",
              },
              {
                icon: Star,
                title: "Atención Premium",
                description: "Ambiente exclusivo y servicio personalizado para cada cliente",
              },
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-6">
                  <feature.icon className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-2xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            ¿Listo para tu nuevo look?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Reserva tu cita ahora y recibe confirmación automática por WhatsApp
          </p>
          <Link href="/booking">
            <Button size="lg" variant="secondary" className="px-8 py-6 text-lg">
              <Calendar className="mr-2 h-5 w-5" />
              Reservar Ahora
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-4">Lima Barber Club</h3>
          <p className="text-muted-foreground mb-4">
            Av. Principal 123, Miraflores, Lima<br />
            Lun - Sáb: 9:00 AM - 8:00 PM | Dom: 10:00 AM - 6:00 PM
          </p>
          <p className="text-muted-foreground">
            © 2024 Lima Barber Club. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}