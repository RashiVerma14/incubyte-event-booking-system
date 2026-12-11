import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { env } from '../config/env';
import { EventModel } from '../models/event.model';
import { UserModel } from '../models/user.model';

dotenv.config();

const daysFromNow = (days: number, hour = 19): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const SEED_EVENTS = [
  {
    eventCode: 'CON-AR-2026',
    name: 'Arijit Singh Symphony Live',
    description:
      'An unforgettable evening of live orchestral arrangements, acoustic classics, and high-energy stadium anthems performed under open skies.',
    venue: 'DY Patil Stadium, Navi Mumbai',
    category: 'Concert',
    dateTime: daysFromNow(25, 19),
    price: 2999,
    totalSeats: 800,
    availableSeats: 640,
    imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
    isFeatured: true,
  },
  {
    eventCode: 'FES-SUN-2026',
    name: 'Sunburn Sunset Electronic Festival',
    description:
      'Three stages of progressive house, melodic techno, pyrotechnics, and sunset waterfront vibes featuring international and homegrown DJs.',
    venue: 'Vagator Hilltop, Goa',
    category: 'Festival',
    dateTime: daysFromNow(38, 17),
    price: 3499,
    totalSeats: 1200,
    availableSeats: 920,
    imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    isFeatured: true,
  },
  {
    eventCode: 'THE-MOG-2026',
    name: 'The Great Stage Musical: Tempest',
    description:
      'A visually dazzling contemporary theatre production blending live score, kinetic stagecraft, and timeless storytelling.',
    venue: 'NCPA Tata Theatre, Mumbai',
    category: 'Theatre',
    dateTime: daysFromNow(20, 18),
    price: 1250,
    totalSeats: 300,
    availableSeats: 145,
    imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
    isFeatured: true,
  },
  {
    eventCode: 'SPT-CRI-2026',
    name: 'Champions Night T20 Clash',
    description:
      'Floodlit championship cricket showdown with electrifying crowd atmosphere, fan zones, and pre-match entertainment.',
    venue: 'M. Chinnaswamy Stadium, Bengaluru',
    category: 'Sports',
    dateTime: daysFromNow(45, 19),
    price: 2200,
    totalSeats: 1500,
    availableSeats: 420,
    imageUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
    isFeatured: true,
  },
  {
    eventCode: 'CNF-DEV-2026',
    name: 'FutureStack AI & Cloud Summit',
    description:
      'Full-day engineering conference featuring hands-on workshops, distributed systems keynotes, and founder fireside chats.',
    venue: 'HICC Novotel, Hyderabad',
    category: 'Conference',
    dateTime: daysFromNow(55, 9),
    price: 1899,
    totalSeats: 450,
    availableSeats: 310,
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    isFeatured: false,
  },
  {
    eventCode: 'COM-LAU-2026',
    name: 'Midnight Laughs Stand-Up Gala',
    description:
      'Five headline comedians take the mic for two hours of sharp observational humor, crowd work, and surprise guest sets.',
    venue: 'Kamani Auditorium, New Delhi',
    category: 'Comedy',
    dateTime: daysFromNow(18, 20),
    price: 799,
    totalSeats: 250,
    availableSeats: 38,
    imageUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80',
    isFeatured: false,
  },
  {
    eventCode: 'CON-JAZ-2026',
    name: 'Blue Note Rooftop Jazz Collective',
    description:
      'Candlelit rooftop quartet session pairing brass improvisation, soul vocals, and skyline views.',
    venue: 'The Quarter, Pune',
    category: 'Concert',
    dateTime: daysFromNow(30, 20),
    price: 1450,
    totalSeats: 160,
    availableSeats: 94,
    imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80',
    isFeatured: false,
  },
  {
    eventCode: 'FES-IND-2026',
    name: 'Echoes of Earth Indie & Arts Fair',
    description:
      'Curated indie bands, sustainable art installations, acoustic woodland stages, and artisan culinary pop-ups.',
    venue: 'Embassy Riding School, Bengaluru',
    category: 'Festival',
    dateTime: daysFromNow(70, 15),
    price: 2650,
    totalSeats: 700,
    availableSeats: 580,
    imageUrl: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80',
    isFeatured: false,
  },
];

async function seedDatabase(): Promise<void> {
  await connectDatabase(env.MONGODB_URI);

  for (const item of SEED_EVENTS) {
    await EventModel.updateOne(
      { eventCode: item.eventCode },
      { $setOnInsert: item },
      { upsert: true },
    );
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existingAdmin = await UserModel.findOne({ email: adminEmail.toLowerCase() });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, env.BCRYPT_SALT_ROUNDS);
      await UserModel.create({
        name: 'VyBora Admin',
        email: adminEmail.toLowerCase(),
        passwordHash,
        role: 'ADMIN',
      });
      console.log(`Seeded admin account: ${adminEmail.toLowerCase()}`);
    }
  }

  const userEmail = process.env.SEED_USER_EMAIL;
  const userPassword = process.env.SEED_USER_PASSWORD;
  if (userEmail && userPassword) {
    const existingUser = await UserModel.findOne({ email: userEmail.toLowerCase() });
    if (!existingUser) {
      const passwordHash = await bcrypt.hash(userPassword, env.BCRYPT_SALT_ROUNDS);
      await UserModel.create({
        name: 'Demo Attendee',
        email: userEmail.toLowerCase(),
        passwordHash,
        role: 'USER',
      });
      console.log(`Seeded user account: ${userEmail.toLowerCase()}`);
    }
  }

  console.log(`Seed complete: ensured ${SEED_EVENTS.length} development events exist.`);
  await disconnectDatabase();
}

seedDatabase().catch(async (error) => {
  console.error('Seed failed:', error);
  await disconnectDatabase();
  process.exit(1);
});
