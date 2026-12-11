import { BookingModel, IBooking } from '../models/booking.model';
import { EventModel } from '../models/event.model';
import { AppError } from '../utils/appError';

export class BookingService {
  async bookTickets(userId: string, eventId: string, tickets: number): Promise<IBooking> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new AppError('Ticket count must be an integer of at least 1', 400);
    }

    const existingEvent = await EventModel.findById(eventId);
    if (!existingEvent) {
      throw new AppError('Event not found', 404);
    }

    const now = new Date();
    if (existingEvent.dateTime <= now) {
      throw new AppError('Past events cannot be booked', 400);
    }

    // Atomic conditional decrement guarantees simultaneous requests cannot oversell seats
    const reservedEvent = await EventModel.findOneAndUpdate(
      {
        _id: eventId,
        dateTime: { $gt: now },
        availableSeats: { $gte: tickets },
      },
      {
        $inc: { availableSeats: -tickets },
      },
      { new: true },
    );

    if (!reservedEvent) {
      const latestEvent = await EventModel.findById(eventId);
      if (!latestEvent) {
        throw new AppError('Event not found', 404);
      }
      if (latestEvent.dateTime <= new Date()) {
        throw new AppError('Past events cannot be booked', 400);
      }
      throw new AppError(
        `Insufficient seats available. Only ${latestEvent.availableSeats} seat(s) remaining`,
        409,
      );
    }

    const ticketPriceAtBooking = reservedEvent.price;
    const totalAmount = Number((ticketPriceAtBooking * tickets).toFixed(2));

    try {
      const booking = await BookingModel.create({
        user: userId,
        event: reservedEvent._id,
        tickets,
        ticketPriceAtBooking,
        totalAmount,
        status: 'CONFIRMED',
        bookedAt: new Date(),
      });

      return booking;
    } catch (error) {
      // Compensating seat rollback if booking persistence fails
      await EventModel.updateOne({ _id: reservedEvent._id }, { $inc: { availableSeats: tickets } });
      throw error;
    }
  }

  async getMyBookings(userId: string): Promise<IBooking[]> {
    return BookingModel.find({ user: userId })
      .populate('event', 'eventCode name venue category dateTime price imageUrl availableSeats totalSeats')
      .sort({ bookedAt: -1 });
  }

  async cancelBooking(userId: string, bookingId: string): Promise<IBooking> {
    const existingBooking = await BookingModel.findById(bookingId);
    if (!existingBooking) {
      throw new AppError('Booking not found', 404);
    }

    if (existingBooking.user.toString() !== userId) {
      throw new AppError('You are not authorized to cancel this booking', 403);
    }

    if (existingBooking.status === 'CANCELLED') {
      throw new AppError('This booking has already been cancelled', 400);
    }

    const event = await EventModel.findById(existingBooking.event);
    if (!event) {
      throw new AppError('Associated event not found', 404);
    }

    if (event.dateTime <= new Date()) {
      throw new AppError('Cancellation is only allowed before the event starts', 400);
    }

    // Atomic state guard prevents double cancellation and double seat restoration
    const cancelledBooking = await BookingModel.findOneAndUpdate(
      {
        _id: bookingId,
        user: userId,
        status: 'CONFIRMED',
      },
      {
        $set: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
        },
      },
      { new: true },
    );

    if (!cancelledBooking) {
      throw new AppError('This booking has already been cancelled', 400);
    }

    await EventModel.updateOne(
      { _id: event._id },
      { $inc: { availableSeats: cancelledBooking.tickets } },
    );

    return cancelledBooking;
  }
}

export const bookingService = new BookingService();
