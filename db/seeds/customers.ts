import { db } from '@/db';
import { customers } from '@/db/schema';

async function main() {
    const sampleCustomers = [
        {
            name: 'Juan Carlos Pérez',
            phone: '+51987654321',
            email: 'juan.perez@gmail.com',
            notes: 'Prefiere cortes cortos',
            createdAt: new Date('2024-08-15T10:30:00').toISOString(),
        },
        {
            name: 'María Elena Rodríguez',
            phone: '+51912345678',
            email: 'maria.rodriguez@hotmail.com',
            notes: null,
            createdAt: new Date('2024-09-20T14:15:00').toISOString(),
        },
        {
            name: 'Carlos Alberto Sánchez',
            phone: '+51923456789',
            email: 'carlos.sanchez@outlook.com',
            notes: 'Le gusta el fade bajo',
            createdAt: new Date('2024-07-10T09:45:00').toISOString(),
        },
        {
            name: 'Rosa Isabel Torres',
            phone: '+51934567890',
            email: 'rosa.torres@gmail.com',
            notes: 'Piel sensible',
            createdAt: new Date('2024-10-05T16:20:00').toISOString(),
        },
        {
            name: 'Miguel Ángel Flores',
            phone: '+51945678901',
            email: 'miguel.flores@hotmail.com',
            notes: 'Barba siempre perfilada',
            createdAt: new Date('2024-08-25T11:00:00').toISOString(),
        },
        {
            name: 'Ana Lucía Vega',
            phone: '+51956789012',
            email: 'ana.vega@gmail.com',
            notes: '',
            createdAt: new Date('2024-09-12T13:30:00').toISOString(),
        },
        {
            name: 'Luis Fernando García',
            phone: '+51967890123',
            email: 'luis.garcia@outlook.com',
            notes: 'Alergia a fragancias fuertes',
            createdAt: new Date('2024-07-28T15:45:00').toISOString(),
        },
        {
            name: 'Carmen Patricia López',
            phone: '+51978901234',
            email: 'carmen.lopez@gmail.com',
            notes: null,
            createdAt: new Date('2024-10-18T10:15:00').toISOString(),
        },
        {
            name: 'Diego Alonso Ramírez',
            phone: '+51989012345',
            email: 'diego.ramirez@hotmail.com',
            notes: 'Prefiere cortes modernos con diseño',
            createdAt: new Date('2024-08-05T12:00:00').toISOString(),
        },
        {
            name: 'Sofía Alejandra Cruz',
            phone: '+51990123456',
            email: 'sofia.cruz@outlook.com',
            notes: 'Prefiere productos naturales',
            createdAt: new Date('2024-09-30T14:30:00').toISOString(),
        },
        {
            name: 'Roberto José Morales',
            phone: '+51901234567',
            email: 'roberto.morales@gmail.com',
            notes: 'Le gusta el degradado alto',
            createdAt: new Date('2024-07-15T09:20:00').toISOString(),
        },
        {
            name: 'Valentina Nicole Silva',
            phone: '+51912345670',
            email: 'valentina.silva@hotmail.com',
            notes: '',
            createdAt: new Date('2024-10-22T16:45:00').toISOString(),
        },
        {
            name: 'Jorge Eduardo Castillo',
            phone: '+51923456781',
            email: 'jorge.castillo@gmail.com',
            notes: 'Alérgico a ciertos productos químicos',
            createdAt: new Date('2024-08-18T11:30:00').toISOString(),
        },
        {
            name: 'Paola Andrea Díaz',
            phone: '+51934567892',
            email: 'paola.diaz@outlook.com',
            notes: null,
            createdAt: new Date('2024-09-08T13:15:00').toISOString(),
        },
        {
            name: 'Andrés Felipe Herrera',
            phone: '+51945678903',
            email: 'andres.herrera@hotmail.com',
            notes: 'Prefiere máquina número 2 en los lados',
            createdAt: new Date('2024-07-22T10:00:00').toISOString(),
        },
        {
            name: 'Lucía Fernanda Reyes',
            phone: '+51956789014',
            email: 'lucia.reyes@gmail.com',
            notes: 'Piel sensible, usar productos suaves',
            createdAt: new Date('2024-10-12T15:20:00').toISOString(),
        },
        {
            name: 'Pedro Antonio Mendoza',
            phone: '+51967890125',
            email: 'pedro.mendoza@outlook.com',
            notes: 'Barba con estilo clásico',
            createdAt: new Date('2024-08-30T12:45:00').toISOString(),
        },
        {
            name: 'Isabella Gabriela Vargas',
            phone: '+51978901236',
            email: 'isabella.vargas@gmail.com',
            notes: '',
            createdAt: new Date('2024-09-25T14:00:00').toISOString(),
        },
    ];

    await db.insert(customers).values(sampleCustomers);
    
    console.log('✅ Customers seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});