import { EventFormInput, EventItem, EventSearchParams, PaginationMeta } from '../types/event.types';
import { apiClient } from './apiClient';

export interface EventsListResponse {
  events: EventItem[];
  meta: PaginationMeta;
}

export const eventService = {
  async listUpcoming(params: EventSearchParams = {}): Promise<EventsListResponse> {
    const res = await apiClient.get<{ data: { events: EventItem[] }; meta: PaginationMeta }>(
      '/events',
      { params },
    );
    return { events: res.data.data.events, meta: res.data.meta };
  },

  async searchUpcoming(params: EventSearchParams): Promise<EventsListResponse> {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined),
    );
    const res = await apiClient.get<{ data: { events: EventItem[] }; meta: PaginationMeta }>(
      '/events/search',
      { params: cleanParams },
    );
    return { events: res.data.data.events, meta: res.data.meta };
  },

  async getById(id: string): Promise<EventItem> {
    const res = await apiClient.get<{ data: { event: EventItem } }>(`/events/${id}`);
    return res.data.data.event;
  },

  async create(payload: EventFormInput): Promise<EventItem> {
    const res = await apiClient.post<{ data: { event: EventItem } }>('/events', payload);
    return res.data.data.event;
  },

  async update(
    id: string,
    payload: Partial<EventFormInput> & { addSeats?: number },
  ): Promise<EventItem> {
    const res = await apiClient.put<{ data: { event: EventItem } }>(`/events/${id}`, payload);
    return res.data.data.event;
  },

  async addSeats(id: string, seats: number): Promise<EventItem> {
    const res = await apiClient.post<{ data: { event: EventItem } }>(
      `/events/${id}/add-seats`,
      { seats },
    );
    return res.data.data.event;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/events/${id}`);
  },
};
