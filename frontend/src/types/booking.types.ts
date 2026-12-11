import { EventItem } from './event.types';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface BookingRecord {
  _id: string;
  user:
    | string
    | {
        _id: string;
        name: string;
        email: string;
      };
  event: EventItem | null;
  tickets: number;
  ticketPriceAtBooking: number;
  totalAmount: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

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
