import { FilterQuery, SortOrder } from 'mongoose';
import { BookingModel } from '../models/booking.model';
import { EventModel, IEvent } from '../models/event.model';
import { AppError } from '../utils/appError';
import { CreateEventInput, UpdateEventInput } from '../validators/event.validator';

export interface EventSearchFilters {
  q?: string;
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'dateTime' | 'price' | 'createdAt' | 'availableSeats' | 'name';
  order?: 'asc' | 'desc';
}

export interface PaginatedEventsResult {
  events: IEvent[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class EventService {
  async createEvent(input: CreateEventInput): Promise<IEvent> {
    const normalizedCode = input.eventCode.trim().toUpperCase();
    const existing = await EventModel.findOne({ eventCode: normalizedCode });

    if (existing) {
      throw new AppError(`An event with code "${normalizedCode}" already exists`, 409);
    }

    const event = await EventModel.create({
      ...input,
      eventCode: normalizedCode,
      availableSeats: input.totalSeats,
    });

    return event;
  }

  async listUpcomingEvents(
    options: Pick<EventSearchFilters, 'page' | 'limit' | 'sortBy' | 'order' | 'featured'> = {},
  ): Promise<PaginatedEventsResult> {
    return this.searchUpcomingEvents(options);
  }

  async searchUpcomingEvents(filters: EventSearchFilters): Promise<PaginatedEventsResult> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 12;
    const sortBy = filters.sortBy ?? 'dateTime';
    const order: SortOrder = filters.order === 'desc' ? -1 : 1;

    const now = new Date();
    const query: FilterQuery<IEvent> = {
      dateTime: { $gt: now },
    };

    if (filters.startDate || filters.endDate) {
      const dateCondition: Record<string, Date> = {
        $gt: now,
      };
      if (filters.startDate && filters.startDate > now) {
        dateCondition.$gte = filters.startDate;
        delete dateCondition.$gt;
      }
      if (filters.endDate) {
        dateCondition.$lte = filters.endDate;
      }
      query.dateTime = dateCondition;
    }

    const searchText = filters.q?.trim() || filters.name?.trim();
    if (searchText) {
      const regex = new RegExp(escapeRegex(searchText), 'i');
      if (filters.q?.trim()) {
        query.$or = [{ name: regex }, { venue: regex }, { eventCode: regex }, { category: regex }];
      } else {
        query.name = regex;
      }
    }

    if (filters.venue?.trim()) {
      query.venue = new RegExp(escapeRegex(filters.venue.trim()), 'i');
    }

    if (filters.category?.trim() && filters.category.trim().toLowerCase() !== 'all') {
      query.category = new RegExp(`^${escapeRegex(filters.category.trim())}$`, 'i');
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (filters.minPrice !== undefined) {
        priceFilter.$gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        priceFilter.$lte = filters.maxPrice;
      }
      query.price = priceFilter;
    }

    if (filters.featured !== undefined) {
      query.isFeatured = filters.featured;
    }

    const skip = (page - 1) * limit;
    const [events, total] = await Promise.all([
      EventModel.find(query)
        .sort({ [sortBy]: order })
        .skip(skip)
        .limit(limit),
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

  async getEventById(eventId: string): Promise<IEvent> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', 404);
    }
    return event;
  }

  async updateEvent(eventId: string, input: UpdateEventInput): Promise<IEvent> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (input.eventCode) {
      const normalizedCode = input.eventCode.trim().toUpperCase();
      if (normalizedCode !== event.eventCode) {
        const duplicate = await EventModel.findOne({
          eventCode: normalizedCode,
          _id: { $ne: event._id },
        });
        if (duplicate) {
          throw new AppError(`An event with code "${normalizedCode}" already exists`, 409);
        }
        event.eventCode = normalizedCode;
      }
    }

    const bookedSeats = event.totalSeats - event.availableSeats;

    if (input.addSeats !== undefined) {
      event.totalSeats += input.addSeats;
      event.availableSeats += input.addSeats;
    } else if (input.totalSeats !== undefined) {
      if (input.totalSeats < bookedSeats) {
        throw new AppError(
          `Cannot reduce total seats below already booked seats (${bookedSeats})`,
          400,
        );
      }
      event.totalSeats = input.totalSeats;
      event.availableSeats = input.totalSeats - bookedSeats;
    }

    if (input.name !== undefined) event.name = input.name;
    if (input.description !== undefined) event.description = input.description;
    if (input.venue !== undefined) event.venue = input.venue;
    if (input.category !== undefined) event.category = input.category;
    if (input.dateTime !== undefined) event.dateTime = input.dateTime;
    if (input.price !== undefined) event.price = input.price;
    if (input.imageUrl !== undefined) event.imageUrl = input.imageUrl;
    if (input.isFeatured !== undefined) event.isFeatured = input.isFeatured;

    await event.save();
    return event;
  }

  async addSeats(eventId: string, seats: number): Promise<IEvent> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new AppError('Seat count must be a positive whole number', 400);
    }

    const updatedEvent = await EventModel.findOneAndUpdate(
      { _id: eventId },
      { $inc: { totalSeats: seats, availableSeats: seats } },
      { new: true },
    );

    if (!updatedEvent) {
      throw new AppError('Event not found', 404);
    }

    return updatedEvent;
  }

  async deleteEvent(eventId: string): Promise<void> {
    const event = await EventModel.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    const hasConfirmedBookings = await BookingModel.exists({
      event: event._id,
      status: 'CONFIRMED',
    });

    if (hasConfirmedBookings && event.dateTime > new Date()) {
      throw new AppError('Cannot delete an upcoming event with active confirmed bookings', 409);
    }

    await event.deleteOne();
  }
}

export const eventService = new EventService();
