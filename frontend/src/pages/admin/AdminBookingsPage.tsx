import React, { useCallback, useEffect, useState } from 'react';
import { Pagination } from '../../components/events/Pagination';
import { useToast } from '../../hooks/useToast';
import { adminService, getApiErrorMessage } from '../../services';
import { BookingRecord } from '../../types/booking.types';
import { PaginationMeta } from '../../types/event.types';
import { formatCurrency, formatDateTimeFull } from '../../utils/formatters';

export const AdminBookingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getAllBookings({
        page,
        limit: 20,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });
      setBookings(res.bookings);
      setMeta(res.meta);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load bookings'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter, showToast]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['ALL', 'CONFIRMED', 'CANCELLED'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                statusFilter === status
                  ? 'bg-violetPrimary text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {meta.total} total booking{meta.total === 1 ? '' : 's'}
        </span>
      </div>

      <div className="rounded-3xl bg-white border border-slate-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
            <thead className="bg-offwhite text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Booking ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Event</th>
                <th className="px-5 py-4">Tickets</th>
                <th className="px-5 py-4">Total Amount</th>
                <th className="px-5 py-4">Booked At</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    Loading bookings...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    No bookings found for the selected filter.
                  </td>
                </tr>
              ) : (
                bookings.map((bk) => {
                  const userObj = typeof bk.user === 'object' ? bk.user : null;
                  return (
                    <tr key={bk._id} className="hover:bg-offwhite/60 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">{bk._id}</td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-navy">{userObj?.name ?? 'User'}</p>
                        <p className="text-xs text-slate-500">{userObj?.email ?? ''}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-navy">
                          {bk.event?.name ?? 'Event Unavailable'}
                        </p>
                        <p className="text-xs text-slate-500">{bk.event?.eventCode ?? ''}</p>
                      </td>
                      <td className="px-5 py-4 font-bold text-navy">{bk.tickets}</td>
                      <td className="px-5 py-4 font-bold text-navy">
                        {formatCurrency(bk.totalAmount)}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {formatDateTimeFull(bk.bookedAt)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            bk.status === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {bk.status}
                        </span>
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
    </div>
  );
};
