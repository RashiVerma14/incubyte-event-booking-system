import { AdminStats, BookingRecord } from '../types/booking.types';
import { EventItem, PaginationMeta } from '../types/event.types';
import { apiClient } from './apiClient';

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const res = await apiClient.get<{ data: AdminStats }>('/admin/stats');
    return res.data.data;
  },

  async getAllEvents(params: { page?: number; limit?: number; q?: string } = {}) {
    const res = await apiClient.get<{ data: { events: EventItem[] }; meta: PaginationMeta }>(
      '/admin/events',
      { params },
    );
    return { events: res.data.data.events, meta: res.data.meta };
  },

  async getAllBookings(params: { page?: number; limit?: number; status?: string } = {}) {
    const res = await apiClient.get<{ data: { bookings: BookingRecord[] }; meta: PaginationMeta }>(
      '/admin/bookings',
      { params },
    );
    return { bookings: res.data.data.bookings, meta: res.data.meta };
  },
};
