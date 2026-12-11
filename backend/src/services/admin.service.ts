import { FilterQuery } from 'mongoose';
import { BookingModel } from '../models/booking.model';
import { EventModel, IEvent } from '../models/event.model';

export interface AdminStats {
  totalEvents: number;
  upcomingEvents: number;
  pastEvents: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalSeats: number;
  availableSeats: number;
  bookedSeats: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class AdminService {
  async getDashboardStats(): Promise<AdminStats> {
    const now = new Date();

    const [
      totalEvents,
      upcomingEvents,
      seatAgg,
      bookingAgg,
    ] = await Promise.all([
      EventModel.countDocuments(),
      EventModel.countDocuments({ dateTime: { $gt: now } }),
      EventModel.aggregate<{ totalSeats: number; availableSeats: number }>([
        {
          $group: {
            _id: null,
            totalSeats: { $sum: '$totalSeats' },
            availableSeats: { $sum: '$availableSeats' },
          },
        },
      ]),
      BookingModel.aggregate<{
        _id: string;
        count: number;
        revenue: number;
      }>([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
      ]),
    ]);

    const seats = seatAgg[0] ?? { totalSeats: 0, availableSeats: 0 };
    const confirmedGroup = bookingAgg.find((b) => b._id === 'CONFIRMED');
    const cancelledGroup = bookingAgg.find((b) => b._id === 'CANCELLED');

    const confirmedBookings = confirmedGroup?.count ?? 0;
    const cancelledBookings = cancelledGroup?.count ?? 0;

    return {
      totalEvents,
      upcomingEvents,
      pastEvents: totalEvents - upcomingEvents,
      totalBookings: confirmedBookings + cancelledBookings,
      confirmedBookings,
      cancelledBookings,
      totalRevenue: confirmedGroup?.revenue ?? 0,
      totalSeats: seats.totalSeats,
      availableSeats: seats.availableSeats,
      bookedSeats: Math.max(0, seats.totalSeats - seats.availableSeats),
    };
  }

  async getAllEvents(options: { page?: number; limit?: number; q?: string }) {
    const page = options.page ?? 1;
    const limit = options.limit ?? 20;
    const query: FilterQuery<IEvent> = {};

    if (options.q?.trim()) {
      const regex = new RegExp(escapeRegex(options.q.trim()), 'i');
      query.$or = [{ name: regex }, { eventCode: regex }, { venue: regex }, { category: regex }];
    }

    const skip = (page - 1) * limit;
    const [events, total] = await Promise.all([
      EventModel.find(query).sort({ dateTime: 1 }).skip(skip).limit(limit),
      EventModel.countDocuments(query),
    ]);

    return {
      events,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getAllBookings(options: { page?: number; limit?: number; status?: string }) {
    const page = options.page ?? 1;
    const limit = options.limit ?? 20;
    const query: Record<string, unknown> = {};

    if (options.status === 'CONFIRMED' || options.status === 'CANCELLED') {
      query.status = options.status;
    }

    const skip = (page - 1) * limit;
    const [bookings, total] = await Promise.all([
      BookingModel.find(query)
        .populate('user', 'name email role')
        .populate('event', 'eventCode name venue category dateTime price')
        .sort({ bookedAt: -1 })
        .skip(skip)
        .limit(limit),
      BookingModel.countDocuments(query),
    ]);

    return {
      bookings,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }
}

export const adminService = new AdminService();
