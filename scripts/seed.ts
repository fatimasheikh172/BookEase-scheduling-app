import dotenv from 'dotenv';
import path from 'path';

// Load environment variables FIRST, before any other imports
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Now import modules that depend on environment variables
import connectDB from '../src/lib/mongodb';
import Business from '../src/models/Business';
import Service from '../src/models/Service';
import Appointment from '../src/models/Appointment';
import { DayOfWeek, AppointmentStatus } from '../src/types';
import { addDays, startOfDay, setHours, setMinutes } from 'date-fns';

async function seed() {
  try {
    console.log('🌱 Starting seed process...');

    await connectDB();

    await Business.deleteMany({});
    await Service.deleteMany({});
    await Appointment.deleteMany({});

    console.log('🗑️  Cleared existing data');

    const business = await Business.create({
      name: 'Glamour Studio',
      slug: 'glamour-studio',
      description: 'Your premier destination for beauty and wellness. We offer professional hair, nail, and skincare services in a relaxing atmosphere.',
      email: 'contact@glamourstudio.com',
      phone: '(555) 123-4567',
      address: '123 Beauty Lane, Style City, ST 12345',
      workingHours: {
        [DayOfWeek.MONDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
        [DayOfWeek.TUESDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
        [DayOfWeek.WEDNESDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
        [DayOfWeek.THURSDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
        [DayOfWeek.FRIDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
        [DayOfWeek.SATURDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
        [DayOfWeek.SUNDAY]: { isOpen: false, startTime: '09:00', endTime: '18:00' },
      },
      breaks: [
        { startTime: '13:00', endTime: '14:00' }
      ],
      bufferTime: 15,
      blockedDates: [],
    });

    console.log('✅ Created business: Glamour Studio');

    const services = await Service.create([
      {
        businessId: business._id,
        name: 'Haircut',
        description: 'Professional haircut with styling',
        duration: 45,
        price: 25,
        category: 'Hair',
        isActive: true,
      },
      {
        businessId: business._id,
        name: 'Hair Color',
        description: 'Full hair coloring service with premium products',
        duration: 120,
        price: 80,
        category: 'Hair',
        isActive: true,
      },
      {
        businessId: business._id,
        name: 'Consultation',
        description: 'One-on-one consultation to discuss your beauty goals',
        duration: 60,
        price: 50,
        category: 'Consultation',
        isActive: true,
      },
      {
        businessId: business._id,
        name: 'Manicure',
        description: 'Classic manicure with polish of your choice',
        duration: 45,
        price: 30,
        category: 'Nails',
        isActive: true,
      },
      {
        businessId: business._id,
        name: 'Pedicure',
        description: 'Relaxing pedicure with foot massage',
        duration: 60,
        price: 35,
        category: 'Nails',
        isActive: true,
      },
      {
        businessId: business._id,
        name: 'Facial Treatment',
        description: 'Deep cleansing facial with moisturizing treatment',
        duration: 90,
        price: 60,
        category: 'Skincare',
        isActive: true,
      },
    ]);

    console.log(`✅ Created ${services.length} services`);

    const today = startOfDay(new Date());
    const appointments = [];

    appointments.push(
      {
        businessId: business._id,
        serviceId: services[0]._id,
        clientName: 'Sarah Johnson',
        clientEmail: 'sarah.j@email.com',
        clientPhone: '(555) 234-5678',
        date: today,
        timeSlot: '10:00',
        status: AppointmentStatus.CONFIRMED,
        notes: 'Please use scissors only, no clippers',
        referenceNumber: 'BK-2026-0001',
      },
      {
        businessId: business._id,
        serviceId: services[3]._id,
        clientName: 'Emily Davis',
        clientEmail: 'emily.d@email.com',
        clientPhone: '(555) 345-6789',
        date: today,
        timeSlot: '14:30',
        status: AppointmentStatus.PENDING,
        referenceNumber: 'BK-2026-0002',
      },
      {
        businessId: business._id,
        serviceId: services[1]._id,
        clientName: 'Michael Brown',
        clientEmail: 'michael.b@email.com',
        clientPhone: '(555) 456-7890',
        date: addDays(today, 1),
        timeSlot: '09:00',
        status: AppointmentStatus.CONFIRMED,
        notes: 'Looking for a natural blonde shade',
        referenceNumber: 'BK-2026-0003',
      },
      {
        businessId: business._id,
        serviceId: services[4]._id,
        clientName: 'Jessica Wilson',
        clientEmail: 'jessica.w@email.com',
        clientPhone: '(555) 567-8901',
        date: addDays(today, 1),
        timeSlot: '15:00',
        status: AppointmentStatus.CONFIRMED,
        referenceNumber: 'BK-2026-0004',
      },
      {
        businessId: business._id,
        serviceId: services[2]._id,
        clientName: 'David Martinez',
        clientEmail: 'david.m@email.com',
        clientPhone: '(555) 678-9012',
        date: addDays(today, 2),
        timeSlot: '10:00',
        status: AppointmentStatus.PENDING,
        notes: 'Interested in skincare package',
        referenceNumber: 'BK-2026-0005',
      },
      {
        businessId: business._id,
        serviceId: services[5]._id,
        clientName: 'Amanda Taylor',
        clientEmail: 'amanda.t@email.com',
        clientPhone: '(555) 789-0123',
        date: addDays(today, 3),
        timeSlot: '11:00',
        status: AppointmentStatus.CONFIRMED,
        referenceNumber: 'BK-2026-0006',
      },
      {
        businessId: business._id,
        serviceId: services[0]._id,
        clientName: 'James Anderson',
        clientEmail: 'james.a@email.com',
        clientPhone: '(555) 890-1234',
        date: addDays(today, 4),
        timeSlot: '09:30',
        status: AppointmentStatus.CONFIRMED,
        referenceNumber: 'BK-2026-0007',
      },
      {
        businessId: business._id,
        serviceId: services[3]._id,
        clientName: 'Lisa Thompson',
        clientEmail: 'lisa.t@email.com',
        clientPhone: '(555) 901-2345',
        date: addDays(today, 5),
        timeSlot: '14:00',
        status: AppointmentStatus.PENDING,
        referenceNumber: 'BK-2026-0008',
      },
      {
        businessId: business._id,
        serviceId: services[0]._id,
        clientName: 'Robert Garcia',
        clientEmail: 'robert.g@email.com',
        clientPhone: '(555) 012-3456',
        date: addDays(today, -2),
        timeSlot: '10:30',
        status: AppointmentStatus.COMPLETED,
        referenceNumber: 'BK-2026-0009',
      },
      {
        businessId: business._id,
        serviceId: services[4]._id,
        clientName: 'Maria Rodriguez',
        clientEmail: 'maria.r@email.com',
        clientPhone: '(555) 123-4568',
        date: addDays(today, -1),
        timeSlot: '15:30',
        status: AppointmentStatus.CANCELLED,
        notes: 'Client requested cancellation',
        referenceNumber: 'BK-2026-0010',
      }
    );

    await Appointment.create(appointments);

    console.log(`✅ Created ${appointments.length} appointments`);
    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Demo Details:');
    console.log(`   Business: ${business.name}`);
    console.log(`   Slug: ${business.slug}`);
    console.log(`   Booking URL: http://localhost:3000/book/${business.slug}`);
    console.log(`   Dashboard URL: http://localhost:3000/dashboard`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
