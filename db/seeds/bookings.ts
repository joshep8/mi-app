import { db } from '@/db';
import { bookings } from '@/db/schema';

async function main() {
    const today = new Date();
    const sampleBookings = [];

    // Helper function to get random item from array
    const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    // Helper function to get date string in YYYY-MM-DD format
    const getDateString = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Helper function to get random past date for createdAt (within last 7 days)
    const getRandomPastDate = (): string => {
        const daysAgo = Math.floor(Math.random() * 7);
        const date = new Date(today);
        date.setDate(date.getDate() - daysAgo);
        return date.toISOString();
    };

    // Status distribution (35 bookings total)
    const statuses = [
        ...Array(14).fill('confirmed'),     // 40%
        ...Array(11).fill('pending'),       // 30%
        ...Array(5).fill('completed'),      // 15%
        ...Array(4).fill('cancelled'),      // 10%
        ...Array(1).fill('no_show')         // 5%
    ];

    // Popular times and regular times
    const popularTimes = ['12:00', '12:30', '13:00', '13:30', '17:00', '17:30', '18:00', '18:30'];
    const regularTimes = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '19:00', '19:30', '20:00'];

    // Notes options (60% should have notes)
    const notesOptions = [
        'Primera vez',
        'Cliente regular',
        'Quiere el mismo estilo de siempre',
        'Cambio de look',
        'Corte degradado',
        'Solo recorte',
        'Afeitado completo incluido',
        'Prefiere estilo clásico',
        'Estilo moderno',
        'Necesita consulta de estilo',
        'Cliente VIP',
        'Recomendado por amigo',
        'Ocasión especial',
        'Corte urgente',
        'Quiere probar nuevo estilo',
        'Cliente satisfecho anteriormente',
        'Prefiere barbero específico',
        'Tiene foto de referencia',
        'Corte para evento',
        'Mantenimiento regular',
        ''
    ];

    // Generate 35 bookings
    for (let i = 0; i < 35; i++) {
        // Distribute dates across next 14 days, with more on weekends
        let dayOffset;
        const rand = Math.random();
        if (rand < 0.35) {
            // 35% on weekends (days 5,6,12,13 - Sat/Sun)
            dayOffset = getRandomItem([5, 6, 12, 13]);
        } else {
            // 65% on weekdays
            dayOffset = Math.floor(Math.random() * 14);
        }

        const bookingDate = new Date(today);
        bookingDate.setDate(bookingDate.getDate() + dayOffset);
        
        // Get time - 40% popular times, 60% regular times
        const timeSlot = Math.random() < 0.4 ? getRandomItem(popularTimes) : getRandomItem(regularTimes);
        
        // Get status from distributed array
        const status = statuses[i];
        
        // Notes - 60% have notes, 40% empty
        const notes = Math.random() < 0.6 ? getRandomItem(notesOptions.slice(0, -1)) : '';
        
        // reminderSent - true for 50% of confirmed/completed
        const reminderSent = (status === 'confirmed' || status === 'completed') && Math.random() < 0.5;

        sampleBookings.push({
            customerId: Math.floor(Math.random() * 18) + 1,
            barberId: Math.floor(Math.random() * 4) + 1,
            serviceId: Math.floor(Math.random() * 6) + 1,
            bookingDate: getDateString(bookingDate),
            bookingTime: timeSlot,
            status: status,
            notes: notes,
            reminderSent: reminderSent,
            createdAt: getRandomPastDate()
        });
    }

    // Sort by date and time for realistic flow
    sampleBookings.sort((a, b) => {
        const dateCompare = a.bookingDate.localeCompare(b.bookingDate);
        if (dateCompare !== 0) return dateCompare;
        return a.bookingTime.localeCompare(b.bookingTime);
    });

    await db.insert(bookings).values(sampleBookings);
    
    console.log('✅ Bookings seeder completed successfully - 35 bookings created across next 14 days');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});