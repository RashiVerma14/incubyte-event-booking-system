import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../../app';
import { EventModel } from '../../models/event.model';
import { UserModel } from '../../models/user.model';
import { clearTestDb, connectTestDb, disconnectTestDb } from '../setup/testDb';

describe('Events API (Integration)', () => {
  let adminToken = '';
  let userToken = '';

  const futureIso = (days: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  };

  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();

    const adminHash = await bcrypt.hash('AdminPass123!', 10);
    await UserModel.create({
      name: 'Admin User',
      email: 'admin@events.test',
      passwordHash: adminHash,
      role: 'ADMIN',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@events.test',
      password: 'AdminPass123!',
    });
    adminToken = adminLogin.body.data.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@events.test',
      password: 'UserPass123!',
    });
    userToken = userRes.body.data.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('allows ADMIN to create an event and blocks USER with 403', async () => {
    const payload = {
      eventCode: 'COLDPLAY-MUM-26',
      name: 'Coldplay World Tour',
      description: 'Stadium concert featuring lights, fireworks, and greatest hits.',
      venue: 'DY Patil Stadium, Navi Mumbai',
      category: 'Concert',
      dateTime: futureIso(30),
      price: 4500,
      totalSeats: 2000,
      imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200',
      isFeatured: true,
    };

    const unauth = await request(app).post('/api/events').send(payload);
    expect(unauth.status).toBe(401);

    const userAttempt = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(payload);
    expect(userAttempt.status).toBe(403);

    const adminAttempt = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(adminAttempt.status).toBe(201);
    expect(adminAttempt.body.data.event.eventCode).toBe('COLDPLAY-MUM-26');
    expect(adminAttempt.body.data.event.availableSeats).toBe(2000);

    const duplicateAttempt = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(duplicateAttempt.status).toBe(409);
  });

  it('lists upcoming events with pagination and filters via /api/events/search', async () => {
    await EventModel.create([
      {
        eventCode: 'PAST-EVT',
        name: 'Past Show',
        description: 'Expired concert event.',
        venue: 'Delhi Arena',
        category: 'Concert',
        dateTime: new Date(Date.now() - 86400000),
        price: 1000,
        totalSeats: 100,
        availableSeats: 50,
        imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200',
      },
      {
        eventCode: 'CONF-2026',
        name: 'React India Summit',
        description: 'Two days of frontend engineering talks and workshops.',
        venue: 'Taj Convention, Goa',
        category: 'Conference',
        dateTime: new Date(Date.now() + 10 * 86400000),
        price: 2500,
        totalSeats: 400,
        availableSeats: 350,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200',
      },
      {
        eventCode: 'THEATRE-2026',
        name: 'Hamlet Live Theatre',
        description: 'Classic stage adaptation performed by national repertory.',
        venue: 'Prithvi Theatre, Mumbai',
        category: 'Theatre',
        dateTime: new Date(Date.now() + 20 * 86400000),
        price: 850,
        totalSeats: 180,
        availableSeats: 180,
        imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=1200',
      },
    ]);

    const listRes = await request(app).get('/api/events?page=1&limit=10');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.events).toHaveLength(2);
    expect(listRes.body.meta.total).toBe(2);

    const searchRes = await request(app).get(
      '/api/events/search?q=React&category=Conference&minPrice=2000&maxPrice=3000',
    );
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.events).toHaveLength(1);
    expect(searchRes.body.data.events[0].eventCode).toBe('CONF-2026');
  });

  it('retrieves, updates (including adding seats), and deletes an event', async () => {
    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'FEST-GOA-01',
        name: 'Sunset Beach Festival',
        description: 'Live music and food trucks on the beach.',
        venue: 'Vagator Hilltop, Goa',
        category: 'Festival',
        dateTime: futureIso(18),
        price: 1800,
        totalSeats: 300,
        imageUrl: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1200',
      });

    const eventId = createRes.body.data.event._id as string;

    const getRes = await request(app).get(`/api/events/${eventId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.event.name).toBe('Sunset Beach Festival');

    const updateRes = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        price: 1999,
        addSeats: 50,
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.event.price).toBe(1999);
    expect(updateRes.body.data.event.totalSeats).toBe(350);
    expect(updateRes.body.data.event.availableSeats).toBe(350);

    const deleteRes = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await request(app).get(`/api/events/${eventId}`);
    expect(afterDelete.status).toBe(404);
  });
});
