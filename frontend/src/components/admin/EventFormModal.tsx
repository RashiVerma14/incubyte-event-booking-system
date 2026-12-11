import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EventFormInput, EventItem } from '../../types/event.types';

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent: EventItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: EventFormInput) => Promise<void>;
}

const CATEGORIES = ['Concert', 'Festival', 'Theatre', 'Sports', 'Conference', 'Comedy'];

function toLocalDateTimeInput(isoString?: string): string {
  if (!isoString) {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    d.setMinutes(0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  const d = new Date(isoString);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export const EventFormModal: React.FC<EventFormModalProps> = ({
  isOpen,
  editingEvent,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState<EventFormInput>({
    eventCode: '',
    name: '',
    description: '',
    venue: '',
    category: 'Concert',
    dateTime: toLocalDateTimeInput(),
    price: 999,
    totalSeats: 200,
    imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
    isFeatured: false,
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingEvent) {
      setForm({
        eventCode: editingEvent.eventCode,
        name: editingEvent.name,
        description: editingEvent.description,
        venue: editingEvent.venue,
        category: editingEvent.category,
        dateTime: toLocalDateTimeInput(editingEvent.dateTime),
        price: editingEvent.price,
        totalSeats: editingEvent.totalSeats,
        imageUrl: editingEvent.imageUrl,
        isFeatured: editingEvent.isFeatured,
      });
    } else {
      setForm({
        eventCode: '',
        name: '',
        description: '',
        venue: '',
        category: 'Concert',
        dateTime: toLocalDateTimeInput(),
        price: 999,
        totalSeats: 200,
        imageUrl:
          'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
        isFeatured: false,
      });
    }
    setError(null);
  }, [editingEvent, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.eventCode.trim().length < 2) {
      setError('Event code must be at least 2 characters.');
      return;
    }
    if (form.name.trim().length < 3) {
      setError('Event name must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    try {
      await onSubmit({
        ...form,
        eventCode: form.eventCode.trim().toUpperCase(),
        dateTime: new Date(form.dateTime).toISOString(),
        price: Number(form.price),
        totalSeats: Number(form.totalSeats),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save event');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/50 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h2 className="text-xl font-extrabold text-navy">
            {editingEvent ? 'Edit Event Details' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-navy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Event Code
              </label>
              <input
                type="text"
                required
                value={form.eventCode}
                onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                placeholder="EVT-2026-01"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Event Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Sunburn Arena Live"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the event lineup, highlights, and venue experience..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Venue
              </label>
              <input
                type="text"
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="Mahalaxmi Racecourse, Mumbai"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={form.dateTime}
                onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Ticket Price (INR)
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Total Seats
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.totalSeats}
                onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Event Image URL (Unsplash / Pexels)
            </label>
            <input
              type="url"
              required
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-violetPrimary focus:ring-violetPrimary"
            />
            <span className="text-sm font-semibold text-navy">
              Feature this event on the homepage
            </span>
          </label>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary hover:opacity-95 disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : editingEvent ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
