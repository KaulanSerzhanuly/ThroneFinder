import prisma from '../config/database.js';
import bcrypt from 'bcryptjs';

const mockBathrooms = [
  {
    name: 'Union Square Public Restroom',
    address: '333 Post St, San Francisco, CA',
    lat: 37.7879,
    lng: -122.4074,
    type: 'public' as const,
    cleanliness: 3,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Clean and well-maintained. Can get busy during peak hours.',
  },
  {
    name: 'Starbucks - Market St',
    address: '1 Market St, San Francisco, CA',
    lat: 37.7939,
    lng: -122.3959,
    type: 'cafe' as const,
    cleanliness: 4,
    accessibility: true,
    babyChanging: false,
    requiresPurchase: true,
    notes: 'Need to ask for code. Usually clean.',
  },
  {
    name: 'Golden Gate Park Restroom',
    address: 'Golden Gate Park, San Francisco, CA',
    lat: 37.7694,
    lng: -122.4862,
    type: 'park' as const,
    cleanliness: 2,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Basic facilities. Can be crowded on weekends.',
  },
  {
    name: 'Westfield Mall - Level 2',
    address: '865 Market St, San Francisco, CA',
    lat: 37.7847,
    lng: -122.4056,
    type: 'mall' as const,
    cleanliness: 5,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Very clean! Regularly maintained.',
  },
  {
    name: 'Bryant Park Restroom',
    address: 'Bryant Park, New York, NY',
    lat: 40.7536,
    lng: -73.9832,
    type: 'park' as const,
    cleanliness: 5,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Famous for being super clean! Attendant on duty.',
  },
  {
    name: 'Grand Central Terminal',
    address: '89 E 42nd St, New York, NY',
    lat: 40.7527,
    lng: -73.9772,
    type: 'public' as const,
    cleanliness: 4,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Large facility. Well maintained.',
  },
  {
    name: 'The Grove - Public Restroom',
    address: '189 The Grove Dr, Los Angeles, CA',
    lat: 34.0719,
    lng: -118.3560,
    type: 'mall' as const,
    cleanliness: 5,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Luxury mall bathrooms. Very clean!',
  },
  {
    name: 'Millennium Park Restroom',
    address: '201 E Randolph St, Chicago, IL',
    lat: 41.8826,
    lng: -87.6226,
    type: 'park' as const,
    cleanliness: 4,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Well-maintained park facilities.',
  },
];

async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await prisma.notification.deleteMany();
    await prisma.appointment.deleteMany();
    await prisma.bathroom.deleteMany();
    await prisma.user.deleteMany();

    // Create test user
    console.log('👤 Creating test user...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        password: hashedPassword,
        name: 'Test User',
        phoneNumber: '+1234567890',
      },
    });
    console.log(`✅ Created user: ${user.email}`);

    // Create bathrooms
    console.log('🚽 Creating bathrooms...');
    for (const bathroom of mockBathrooms) {
      await prisma.bathroom.create({
        data: bathroom,
      });
    }
    console.log(`✅ Created ${mockBathrooms.length} bathrooms`);

    // Create a sample appointment
    console.log('📅 Creating sample appointment...');
    const firstBathroom = await prisma.bathroom.findFirst();
    if (firstBathroom) {
      const scheduledTime = new Date();
      scheduledTime.setHours(scheduledTime.getHours() + 2); // 2 hours from now

      await prisma.appointment.create({
        data: {
          userId: user.id,
          bathroomId: firstBathroom.id,
          scheduledTime,
          duration: 15,
          phoneNumber: user.phoneNumber!,
          notifyBefore: 10,
          status: 'upcoming',
        },
      });
      console.log('✅ Created sample appointment');
    }

    // Create sample reviews
    console.log('⭐ Creating sample reviews...');
    const bathrooms = await prisma.bathroom.findMany({ take: 3 });
    
    if (bathrooms.length > 0) {
      await prisma.review.create({
        data: {
          bathroomId: bathrooms[0].id,
          userId: user.id,
          userName: user.name!,
          rating: 5,
          comment: 'Absolutely spotless! Best public restroom I\'ve ever used. The attendant keeps it pristine.',
          helpful: 12,
        },
      });

      await prisma.review.create({
        data: {
          bathroomId: bathrooms[0].id,
          userId: user.id,
          userName: 'Anonymous User',
          rating: 4,
          comment: 'Very clean and well-maintained. Only downside is it can get busy during lunch hours.',
          helpful: 5,
        },
      });

      if (bathrooms.length > 1) {
        await prisma.review.create({
          data: {
            bathroomId: bathrooms[1].id,
            userId: user.id,
            userName: user.name!,
            rating: 3,
            comment: 'Decent facilities. Could use better lighting and more frequent cleaning.',
            helpful: 2,
          },
        });
      }

      console.log('✅ Created sample reviews');
    }

    console.log('🎉 Database seeded successfully!');
    console.log('\n📝 Test credentials:');
    console.log('   Email: test@example.com');
    console.log('   Password: password123');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seed();