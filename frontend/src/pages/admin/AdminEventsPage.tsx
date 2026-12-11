import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, PlusCircle, Search, Trash2 } from 'lucide-react';
import { AddSeatsModal } from '../../components/admin/AddSeatsModal';
import { EventFormModal } from '../../components/admin/EventFormModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Pagination } from '../../components/events/Pagination';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { adminService, eventService, getApiErrorMessage } from '../../services';
import { EventFormInput, EventItem, PaginationMeta } from '../../types/event.types';
import { formatCurrency, formatDateTimeFull, isEventPast } from '../../utils/formatters';

export const AdminEventsPage: React.FC = () => {
  const { showToast } = useToast();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getAllEvents({
        page,
        limit: 15,
        q: debouncedSearch || undefined,
      });
      setEvents(res.events);
      setMeta(res.meta);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load events'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, showToast]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleSaveEvent = async (payload: EventFormInput) => {
    setIsSubmitting(true);
    try {
      if (editingEvent) {
        await eventService.update(editingEvent._id, payload);
        showToast('Event updated successfully.', 'success');
      } else {
        await eventService.create(payload);
        showToast('Event created successfully.', 'success');
      }
      setIsFormOpen(false);
      setEditingEvent(null);
      await loadEvents();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Failed to save event');
      showToast(message, 'error');
      throw new Error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSeats = async (eventId: string, addSeats: number) => {
    setIsSubmitting(true);
    try {
      await eventService.update(eventId, { addSeats });
      showToast(`Added ${addSeats} seat(s) successfully.`, 'success');
      setSeatsTarget(null);
      await loadEvents();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Failed to add seats');
      showToast(message, 'error');
      throw new Error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsSubmitting(true);
    try {
      await eventService.remove(deleteTarget._id);
      showToast(`Deleted "${deleteTarget.name}".`, 'success');
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete event'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search events by name, code, or venue..."
            aria-label="Search admin events"
            className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEvent(null);
            setIsFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary shadow-sm hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          Add Event
        </button>
      </div>

      <div className="rounded-3xl bg-white border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
            <thead className="bg-offwhite text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Event</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Schedule</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Seats (Avail / Total)</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Loading events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No events found. Click &quot;Add Event&quot; to publish your first event.
                  </td>
                </tr>
              ) : (
                events.map((ev) => {
                  const past = isEventPast(ev.dateTime);
                  return (
                    <tr key={ev._id} className="hover:bg-offwhite/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={ev.imageUrl}
                            alt={ev.name}
                            className="h-11 w-14 rounded-xl object-cover shrink-0 bg-slate-100"
                          />
                          <div>
                            <p className="font-bold text-navy">{ev.name}</p>
                            <p className="text-xs text-slate-500">
                              {ev.eventCode} · {ev.venue}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-lavenderSoft text-violetPrimary">
                          {ev.category}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <div>{formatDateTimeFull(ev.dateTime)}</div>
                        {past && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-bold text-[10px]">
                            PAST
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-bold text-navy">
                        {formatCurrency(ev.price)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-bold text-navy">{ev.availableSeats}</span>
                        <span className="text-slate-400"> / {ev.totalSeats}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSeatsTarget(ev)}
                            title="Add seats"
                            aria-label={`Add seats for ${ev.name}`}
                            className="p-2 rounded-xl text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                          >
                            <PlusCircle className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(ev);
                              setIsFormOpen(true);
                            }}
                            title="Edit event"
                            aria-label={`Edit ${ev.name}`}
                            className="p-2 rounded-xl text-violetPrimary bg-lavenderSoft hover:bg-violet-200 transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ev)}
                            title="Delete event"
                            aria-label={`Delete ${ev.name}`}
                            className="p-2 rounded-xl text-coralAccent bg-rose-50 hover:bg-rose-100 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination meta={meta} onPageChange={(next) => setPage(next)} />

      <EventFormModal
        isOpen={isFormOpen}
        editingEvent={editingEvent}
        isSubmitting={isSubmitting}
        onClose={() => {
          setIsFormOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={handleSaveEvent}
      />

      <AddSeatsModal
        event={seatsTarget}
        isSubmitting={isSubmitting}
        onClose={() => setSeatsTarget(null)}
        onSubmit={handleAddSeats}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete event?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name ?? ''}" (${deleteTarget?.eventCode ?? ''})? This action cannot be undone.`}
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
        isLoading={isSubmitting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
