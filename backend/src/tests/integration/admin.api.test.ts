import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../../app';
import { EventModel } from '../../models/event.model';
import { UserModel } from '../../models/user.model';
import { clearTestDb, connectTestDb, disconnectTestDb } from '../setup/testDb';

describe('Admin Management & Safety API (Integration)', () => {
  let adminToken = '';
  let userToken = '';

  const daysOffset = (days: number): Date => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  };

  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();

    const adminHash = await bcrypt.hash('AdminPass123!', 10);
    await UserModel.create({
      name: 'Platform Admin',
      email: 'admin@vybora.test',
      passwordHash: adminHash,
      role: 'ADMIN',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@vybora.test',
      password: 'AdminPass123!',
    });
    adminToken = adminLogin.body.data.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Attendee User',
      email: 'attendee@vybora.test',
      password: 'UserPass123!',
    });
    userToken = userRes.body.data.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('lists all events (past + upcoming), filters bookings, computes stats, and blocks deleting event with confirmed bookings', async () => {
    const [pastEvent, upcomingEvent] = await EventModel.create([
      {
        eventCode: 'OLD-001',
        name: 'Past Gala',
        description: 'Historical event for admin table verification.',
        venue: 'Delhi',
        category: 'Concert',
        dateTime: daysOffset(-3),
        price: 1000,
        totalSeats: 100,
        availableSeats: 90,
        imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
      },
      {
        eventCode: 'NEW-001',
        name: 'Upcoming Festival',
        description: 'Future festival with active bookings.',
        venue: 'Goa',
        category: 'Festival',
        dateTime: daysOffset(10),
        price: 2000,
        totalSeats: 200,
        availableSeats: 200,
        imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
      },
    ]);

    const bookRes = await request(app)
      .post(`/api/events/${upcomingEvent._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });
    expect(bookRes.status).toBe(201);

    // Admin events includes both past and upcoming
    const adminEventsRes = await request(app)
      .get('/api/admin/events')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminEventsRes.status).toBe(200);
    expect(adminEventsRes.body.data.events).toHaveLength(2);

    // Admin bookings returns populated booking
    const adminBookingsRes = await request(app)
      .get('/api/admin/bookings?status=CONFIRMED')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminBookingsRes.status).toBe(200);
    expect(adminBookingsRes.body.data.bookings).toHaveLength(1);
    expect(adminBookingsRes.body.data.bookings[0].user.email).toBe('attendee@vybora.test');

    // Stats check
    const statsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.totalEvents).toBe(2);
    expect(statsRes.body.data.upcomingEvents).toBe(1);
    expect(statsRes.body.data.pastEvents).toBe(1);
    expect(statsRes.body.data.totalRevenue).toBe(4000);

    // Deleting upcoming event with confirmed booking is blocked -> 409
    const blockedDelete = await request(app)
      .delete(`/api/events/${upcomingEvent._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(blockedDelete.status).toBe(409);

    // Past event with no confirmed bookings can be deleted -> 200
    const allowedDelete = await request(app)
      .delete(`/api/events/${pastEvent._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allowedDelete.status).toBe(200);
  });
});
