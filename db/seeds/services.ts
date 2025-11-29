import { db } from '@/db';
import { services } from '@/db/schema';

async function main() {
    // Clear existing data
    await db.delete(services);

    const sampleServices = [
        {
            name: 'Corte Clásico',
            description: 'Corte tradicional con tijera y máquina',
            price: 25,
            durationMinutes: 30,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Corte Moderno',
            description: 'Corte actualizado con técnicas modernas y fade',
            price: 30,
            durationMinutes: 40,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Barba',
            description: 'Arreglo y perfilado de barba profesional',
            price: 15,
            durationMinutes: 20,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Corte + Barba Combo',
            description: 'Servicio completo de corte y barba',
            price: 40,
            durationMinutes: 50,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Diseño Especial',
            description: 'Diseños personalizados y dibujos en cabello',
            price: 35,
            durationMinutes: 45,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Afeitado Clásico',
            description: 'Afeitado tradicional con navaja y toallas calientes',
            price: 20,
            durationMinutes: 25,
            createdAt: new Date().toISOString(),
        },
    ];

    await db.insert(services).values(sampleServices);
    
    console.log('✅ Services seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});