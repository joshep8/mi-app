import { db } from '@/db';
import { barbers } from '@/db/schema';

async function main() {
    const sampleBarbers = [
        {
            name: 'Carlos',
            specialties: 'Especialista en fades y degradados modernos',
            photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
            available: true,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Miguel',
            specialties: 'Experto en barba y afeitado clásico',
            photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Miguel',
            available: true,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Luis',
            specialties: 'Cortes clásicos y tradicionales',
            photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luis',
            available: true,
            createdAt: new Date().toISOString(),
        },
        {
            name: 'Diego',
            specialties: 'Diseños modernos y estilos vanguardistas',
            photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diego',
            available: true,
            createdAt: new Date().toISOString(),
        },
    ];

    await db.insert(barbers).values(sampleBarbers);
    
    console.log('✅ Barbers seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});