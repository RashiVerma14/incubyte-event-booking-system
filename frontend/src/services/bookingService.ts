import { BookingRecord } from '../types/booking.types';
import { apiClient } from './apiClient';

export const bookingService = {
  async bookTickets(eventId: string, tickets: number): Promise<BookingRecord> {
    const res = await apiClient.post<{ data: { booking: BookingRecord } }>(
      `/events/${eventId}/book`,
      { tickets },
    );
    return res.data.data.booking;
  },

  async getMyBookings(): Promise<BookingRecord[]> {
    const res = await apiClient.get<{ data: { bookings: BookingRecord[] } }>('/bookings/me');
    return res.data.data.bookings;
  },

  async cancelBooking(bookingId: string): Promise<BookingRecord> {
    const res = await apiClient.post<{ data: { booking: BookingRecord } }>(
      `/bookings/${bookingId}/cancel`,
    );
    return res.data.data.booking;
  },
};
