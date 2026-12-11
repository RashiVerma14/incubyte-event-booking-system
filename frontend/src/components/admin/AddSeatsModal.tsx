import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { EventItem } from '../../types/event.types';

interface AddSeatsModalProps {
  event: EventItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (eventId: string, addSeats: number) => Promise<void>;
}

export const AddSeatsModal: React.FC<AddSeatsModalProps> = ({
  event,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [seatsToAdd, setSeatsToAdd] = useState<number>(25);
  const [error, setError] = useState<string | null>(null);

  if (!event) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!Number.isInteger(seatsToAdd) || seatsToAdd < 1) {
      setError('Enter a whole number of at least 1 seat.');
      return;
    }
    try {
      await onSubmit(event._id, seatsToAdd);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add seats');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="h-5 w-5 text-violetPrimary" />
            <h2 className="text-lg font-extrabold text-navy">Add Seats</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-navy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600">
          Adding capacity to <span className="font-bold text-navy">{event.name}</span>. Current
          available seats: <span className="font-bold text-violetPrimary">{event.availableSeats}</span>{' '}
          / {event.totalSeats}.
        </p>

        {error && (
          <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Seats to Add
            </label>
            <input
              type="number"
              min={1}
              required
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-sm font-bold text-white gradient-primary hover:opacity-95 disabled:opacity-60"
            >
              {isSubmitting ? 'Updating...' : 'Add Capacity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
