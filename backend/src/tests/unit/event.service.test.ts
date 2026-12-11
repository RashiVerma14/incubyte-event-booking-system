import { EventModel } from '../../models/event.model';
import { EventService } from '../../services/event.service';
import { clearTestDb, connectTestDb, disconnectTestDb } from '../setup/testDb';

describe('EventService (Unit)', () => {
  const eventService = new EventService();

  const futureDate = (daysFromNow: number): Date => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date;
  };

  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('creates an event with unique uppercase eventCode and availableSeats equal to totalSeats', async () => {
    const created = await eventService.createEvent({
      eventCode: 'sunburn-2026',
      name: 'Sunburn Arena Live',
      description: 'An electrifying outdoor electronic music night with headline DJs.',
      venue: 'Mahalaxmi Racecourse, Mumbai',
      category: 'Festival',
      dateTime: futureDate(15),
      price: 2499,
      totalSeats: 500,
      imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200',
      isFeatured: true,
    });

    expect(created.eventCode).toBe('SUNBURN-2026');
    expect(created.totalSeats).toBe(500);
    expect(created.availableSeats).toBe(500);
  });

  it('rejects duplicate eventCode with 409', async () => {
    const payload = {
      eventCode: 'EVT-DUP-01',
      name: 'Indie Acoustic Night',
      description: 'Intimate acoustic showcase featuring emerging indie artists.',
      venue: 'Blue Frog, Pune',
      category: 'Concert',
      dateTime: futureDate(10),
      price: 999,
      totalSeats: 150,
      imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200',
      isFeatured: false,
    };

    await eventService.createEvent(payload);

    await expect(
      eventService.createEvent({
        ...payload,
        eventCode: 'evt-dup-01',
        name: 'Another Event',
      }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('returns only upcoming events in default listing and supports search filters, sorting, and pagination', async () => {
    await EventModel.create([
      {
        eventCode: 'PAST-001',
        name: 'Past Tech Meetup',
        description: 'Already concluded developer conference.',
        venue: 'Bengaluru Hub',
        category: 'Conference',
        dateTime: futureDate(-5),
        price: 500,
        totalSeats: 100,
        availableSeats: 50,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200',
      },
      {
        eventCode: 'UP-001',
        name: 'Symphony Under Stars',
        description: 'Classical orchestra evening under the open sky.',
        venue: 'Jawahar Stadium, Delhi',
        category: 'Concert',
        dateTime: futureDate(5),
        price: 1500,
        totalSeats: 300,
        availableSeats: 280,
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200',
      },
      {
        eventCode: 'UP-002',
        name: 'Premier Cricket Clash',
        description: 'High-stakes T20 night match under floodlights.',
        venue: 'Wankhede Stadium, Mumbai',
        category: 'Sports',
        dateTime: futureDate(12),
        price: 3200,
        totalSeats: 1000,
        availableSeats: 400,
        imageUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200',
      },
      {
        eventCode: 'UP-003',
        name: 'Mumbai Jazz Night',
        description: 'Smooth jazz quartet performing live classics.',
        venue: 'NCPA Theatre, Mumbai',
        category: 'Concert',
        dateTime: futureDate(20),
        price: 1200,
        totalSeats: 200,
        availableSeats: 120,
        imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=1200',
      },
    ]);

    const upcoming = await eventService.listUpcomingEvents({ page: 1, limit: 10 });
    expect(upcoming.meta.total).toBe(3);
    expect(upcoming.events.every((e) => new Date(e.dateTime).getTime() > Date.now())).toBe(true);

    const filtered = await eventService.searchUpcomingEvents({
      category: 'Concert',
      venue: 'Mumbai',
      minPrice: 1000,
      maxPrice: 1400,
      page: 1,
      limit: 5,
      sortBy: 'price',
      order: 'asc',
    });

    expect(filtered.meta.total).toBe(1);
    expect(filtered.events[0].eventCode).toBe('UP-003');
  });

  it('preserves booked seat count when updating totalSeats or adding seats', async () => {
    const event = await EventModel.create({
      eventCode: 'SEAT-TEST-1',
      name: 'Comedy Gala',
      description: 'Stand-up comedy special with top headliners.',
      venue: 'Canvas Laugh Club, Mumbai',
      category: 'Comedy',
      dateTime: futureDate(14),
      price: 799,
      totalSeats: 100,
      availableSeats: 70, // 30 booked
      imageUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=1200',
    });

    const added = await eventService.updateEvent(event._id.toString(), {
      addSeats: 25,
    });
    expect(added.totalSeats).toBe(125);
    expect(added.availableSeats).toBe(95);

    await expect(
      eventService.updateEvent(event._id.toString(), {
        totalSeats: 20, // less than 30 booked
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('adds seats atomically via addSeats while preserving booked seats and rejecting invalid quantities', async () => {
    const event = await EventModel.create({
      eventCode: 'ADD-SEAT-UNIT',
      name: 'Acoustic Evening',
      description: 'Live unplugged performance.',
      venue: 'Habitat, Mumbai',
      category: 'Concert',
      dateTime: futureDate(10),
      price: 699,
      totalSeats: 80,
      availableSeats: 55, // 25 booked
      imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200',
    });

    const updated = await eventService.addSeats(event._id.toString(), 45);
    expect(updated.totalSeats).toBe(125);
    expect(updated.availableSeats).toBe(100);

    await expect(eventService.addSeats(event._id.toString(), 0)).rejects.toMatchObject({
      statusCode: 400,
    });
    await expect(eventService.addSeats(event._id.toString(), -5)).rejects.toMatchObject({
      statusCode: 400,
    });
    await expect(eventService.addSeats(event._id.toString(), 2.5)).rejects.toMatchObject({
      statusCode: 400,
    });
    await expect(
      eventService.addSeats('507f1f77bcf86cd799439011', 10),
    ).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});
