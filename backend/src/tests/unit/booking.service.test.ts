import bcrypt from 'bcrypt';
import { BookingModel } from '../../models/booking.model';
import { EventModel } from '../../models/event.model';
import { UserModel } from '../../models/user.model';
import { BookingService } from '../../services/booking.service';
import { clearTestDb, connectTestDb, disconnectTestDb } from '../setup/testDb';

describe('BookingService (Unit)', () => {
  const bookingService = new BookingService();

  const futureDate = (days: number): Date => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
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

  async function createUserAndEvent(options?: {
    totalSeats?: number;
    availableSeats?: number;
    price?: number;
    daysFromNow?: number;
  }) {
    const passwordHash = await bcrypt.hash('Pass1234!', 10);
    const user = await UserModel.create({
      name: 'Ticket Buyer',
      email: `buyer-${Date.now()}-${Math.random()}@test.com`,
      passwordHash,
      role: 'USER',
    });

    const totalSeats = options?.totalSeats ?? 10;
    const availableSeats = options?.availableSeats ?? totalSeats;
    const event = await EventModel.create({
      eventCode: `EVT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      name: 'Live Concert Test',
      description: 'Unit test live concert event description.',
      venue: 'Test Arena',
      category: 'Concert',
      dateTime: futureDate(options?.daysFromNow ?? 7),
      price: options?.price ?? 1200,
      totalSeats,
      availableSeats,
      imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200',
    });

    return { user, event };
  }

  it('creates a confirmed booking, snapshots price, and decrements availableSeats', async () => {
    const { user, event } = await createUserAndEvent({ totalSeats: 20, price: 1500 });

    const booking = await bookingService.bookTickets(user._id.toString(), event._id.toString(), 3);

    expect(booking.status).toBe('CONFIRMED');
    expect(booking.tickets).toBe(3);
    expect(booking.ticketPriceAtBooking).toBe(1500);
    expect(booking.totalAmount).toBe(4500);

    const updatedEvent = await EventModel.findById(event._id);
    expect(updatedEvent!.availableSeats).toBe(17);

    // Even if event price changes later, existing booking keeps booking-time price
    updatedEvent!.price = 2500;
    await updatedEvent!.save();
    const persistedBooking = await BookingModel.findById(booking._id);
    expect(persistedBooking!.ticketPriceAtBooking).toBe(1500);
    expect(persistedBooking!.totalAmount).toBe(4500);
  });

  it('rejects booking past events and insufficient seat requests', async () => {
    const { user, event: pastEvent } = await createUserAndEvent({ daysFromNow: -2 });
    await expect(
      bookingService.bookTickets(user._id.toString(), pastEvent._id.toString(), 1),
    ).rejects.toMatchObject({ statusCode: 400 });

    const { user: user2, event: smallEvent } = await createUserAndEvent({
      totalSeats: 5,
      availableSeats: 2,
    });
    await expect(
      bookingService.bookTickets(user2._id.toString(), smallEvent._id.toString(), 3),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('prevents overselling under concurrent booking attempts', async () => {
    const { event } = await createUserAndEvent({ totalSeats: 5, availableSeats: 5, price: 1000 });
    const passwordHash = await bcrypt.hash('Pass1234!', 10);
    const users = await UserModel.insertMany(
      Array.from({ length: 8 }, (_, idx) => ({
        name: `Concurrent User ${idx}`,
        email: `concurrent-${idx}@test.com`,
        passwordHash,
        role: 'USER',
      })),
    );

    const results = await Promise.allSettled(
      users.map((u) => bookingService.bookTickets(u._id.toString(), event._id.toString(), 2)),
    );

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    // Only 2 bookings of 2 tickets (4 tickets total) can succeed out of 5 seats; 6 must fail
    expect(fulfilled).toHaveLength(2);
    expect(rejected).toHaveLength(6);

    const freshEvent = await EventModel.findById(event._id);
    expect(freshEvent!.availableSeats).toBe(1);
    expect(freshEvent!.availableSeats).toBeGreaterThanOrEqual(0);
  });

  it('cancels booking for owner, prevents double cancellation, and restores seats', async () => {
    const { user, event } = await createUserAndEvent({ totalSeats: 10, price: 900 });
    const booking = await bookingService.bookTickets(user._id.toString(), event._id.toString(), 4);

    const afterBook = await EventModel.findById(event._id);
    expect(afterBook!.availableSeats).toBe(6);

    const cancelled = await bookingService.cancelBooking(
      user._id.toString(),
      booking._id.toString(),
    );
    expect(cancelled.status).toBe('CANCELLED');
    expect(cancelled.cancelledAt).toBeDefined();

    const afterCancel = await EventModel.findById(event._id);
    expect(afterCancel!.availableSeats).toBe(10);

    await expect(
      bookingService.cancelBooking(user._id.toString(), booking._id.toString()),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('prevents unauthorized user or cancellation after event start', async () => {
    const { user, event } = await createUserAndEvent({ totalSeats: 10 });
    const otherHash = await bcrypt.hash('Other123!', 10);
    const otherUser = await UserModel.create({
      name: 'Other User',
      email: 'other@test.com',
      passwordHash: otherHash,
      role: 'USER',
    });

    const booking = await bookingService.bookTickets(user._id.toString(), event._id.toString(), 2);

    await expect(
      bookingService.cancelBooking(otherUser._id.toString(), booking._id.toString()),
    ).rejects.toMatchObject({ statusCode: 403 });

    // Move event date into the past to verify event-started rule
    event.dateTime = futureDate(-1);
    await event.save();

    await expect(
      bookingService.cancelBooking(user._id.toString(), booking._id.toString()),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('prevents double seat restoration when cancellation is triggered concurrently', async () => {
    const { user, event } = await createUserAndEvent({ totalSeats: 10, price: 800 });
    const booking = await bookingService.bookTickets(user._id.toString(), event._id.toString(), 4);

    const cancelAttempts = await Promise.allSettled([
      bookingService.cancelBooking(user._id.toString(), booking._id.toString()),
      bookingService.cancelBooking(user._id.toString(), booking._id.toString()),
      bookingService.cancelBooking(user._id.toString(), booking._id.toString()),
    ]);

    const succeeded = cancelAttempts.filter((r) => r.status === 'fulfilled');
    const failed = cancelAttempts.filter((r) => r.status === 'rejected');

    expect(succeeded).toHaveLength(1);
    expect(failed).toHaveLength(2);

    const afterCancel = await EventModel.findById(event._id);
    expect(afterCancel!.availableSeats).toBe(10);
  });
});
