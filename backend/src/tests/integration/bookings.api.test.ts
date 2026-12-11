import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../../app';
import { EventModel } from '../../models/event.model';
import { UserModel } from '../../models/user.model';
import { clearTestDb, connectTestDb, disconnectTestDb } from '../setup/testDb';

describe('Bookings, Cancellation & Admin Stats API (Integration)', () => {
  let userToken = '';
  let otherUserToken = '';
  let adminToken = '';

  const futureDate = (days: number): Date => {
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
      name: 'Admin User',
      email: 'admin@bookings.test',
      passwordHash: adminHash,
      role: 'ADMIN',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@bookings.test',
      password: 'AdminPass123!',
    });
    adminToken = adminLogin.body.data.token;

    const u1 = await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'u1@bookings.test',
      password: 'Password123!',
    });
    userToken = u1.body.data.token;

    const u2 = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'u2@bookings.test',
      password: 'Password123!',
    });
    otherUserToken = u2.body.data.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('validates ticket quantity, prevents overselling, lists my bookings, and cancels cleanly', async () => {
    const event = await EventModel.create({
      eventCode: 'BOOK-EVT-01',
      name: 'Electro Symphony',
      description: 'Live orchestra meets electronic beats.',
      venue: 'Shanmukhananda Hall, Mumbai',
      category: 'Concert',
      dateTime: futureDate(12),
      price: 1500,
      totalSeats: 4,
      availableSeats: 4,
      imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200',
    });

    // Reject unauthenticated
    const unauth = await request(app)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 1 });
    expect(unauth.status).toBe(401);

    // Reject non-integer / < 1
    const badDecimal = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1.5 });
    expect(badDecimal.status).toBe(400);

    const badZero = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 0 });
    expect(badZero.status).toBe(400);

    // Valid booking of 3 tickets
    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.data.booking.tickets).toBe(3);
    expect(bookRes.body.data.booking.totalAmount).toBe(4500);
    expect(bookRes.body.data.booking.status).toBe('CONFIRMED');

    const bookingId = bookRes.body.data.booking._id as string;

    // Exceed remaining 1 seat -> 409
    const overBookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${otherUserToken}`)
      .send({ tickets: 2 });
    expect(overBookRes.status).toBe(409);

    // List my bookings
    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookings.status).toBe(200);
    expect(myBookings.body.data.bookings).toHaveLength(1);
    expect(myBookings.body.data.bookings[0].event.name).toBe('Electro Symphony');

    // Another user cannot cancel -> 403
    const wrongOwnerCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherUserToken}`);
    expect(wrongOwnerCancel.status).toBe(403);

    // Admin stats reflect confirmed booking before cancel
    const statsBefore = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(statsBefore.status).toBe(200);
    expect(statsBefore.body.data.confirmedBookings).toBe(1);
    expect(statsBefore.body.data.totalRevenue).toBe(4500);

    // Owner cancels -> 200 and seats restored
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('CANCELLED');

    const eventAfter = await request(app).get(`/api/events/${event._id}`);
    expect(eventAfter.body.data.event.availableSeats).toBe(4);

    // Duplicate cancel -> 400
    const dupCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(dupCancel.status).toBe(400);
  });

  it('handles concurrent HTTP booking requests without overselling', async () => {
    const event = await EventModel.create({
      eventCode: 'RACE-EVT-01',
      name: 'Limited VIP Showcase',
      description: 'Exclusive VIP showcase with strict seat limit.',
      venue: 'Royal Opera House, Mumbai',
      category: 'Theatre',
      dateTime: futureDate(15),
      price: 2000,
      totalSeats: 3,
      availableSeats: 3,
      imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=1200',
    });

    const tokens = [userToken, otherUserToken, userToken, otherUserToken];
    const responses = await Promise.all(
      tokens.map((token) =>
        request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: 2 }),
      ),
    );

    const successes = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(1);
    expect(conflicts).toHaveLength(3);

    const refreshed = await EventModel.findById(event._id);
    expect(refreshed!.availableSeats).toBe(1);
  });

  it('keeps availableSeats unchanged on invalid or past-event booking attempts and handles concurrent cancellations safely', async () => {
    const pastEvent = await EventModel.create({
      eventCode: 'PAST-BOOK-01',
      name: 'Past Event',
      description: 'Event already started in the past.',
      venue: 'Delhi',
      category: 'Concert',
      dateTime: futureDate(-2),
      price: 500,
      totalSeats: 20,
      availableSeats: 20,
      imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
    });

    const pastBookRes = await request(app)
      .post(`/api/events/${pastEvent._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });
    expect(pastBookRes.status).toBe(400);

    const pastAfter = await EventModel.findById(pastEvent._id);
    expect(pastAfter!.availableSeats).toBe(20);

    const activeEvent = await EventModel.create({
      eventCode: 'CONC-CANCEL-01',
      name: 'Concurrent Cancel Event',
      description: 'Testing simultaneous cancellation safety.',
      venue: 'Mumbai',
      category: 'Theatre',
      dateTime: futureDate(10),
      price: 1000,
      totalSeats: 10,
      availableSeats: 10,
      imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800',
    });

    const booked = await request(app)
      .post(`/api/events/${activeEvent._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });
    expect(booked.status).toBe(201);
    const bookingId = booked.body.data.booking._id as string;

    // Concurrent cancellations on the same booking
    const cancelResponses = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`),
    ]);

    expect(cancelResponses.filter((r) => r.status === 200)).toHaveLength(1);
    expect(cancelResponses.filter((r) => r.status === 400)).toHaveLength(1);

    const finalEvent = await EventModel.findById(activeEvent._id);
    expect(finalEvent!.availableSeats).toBe(10);
  });
});
