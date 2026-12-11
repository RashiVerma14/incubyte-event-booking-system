import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { bookingService } from '../services';

jest.mock('../services', () => ({
  bookingService: {
    getMyBookings: jest.fn(),
    cancelBooking: jest.fn(),
  },
  getApiErrorMessage: jest.fn((_err: unknown, fallback: string) => fallback),
}));

const mockedBookingService = bookingService as jest.Mocked<typeof bookingService>;

describe('MyBookingsPage', () => {
  const futureDate = new Date(Date.now() + 10 * 86400000).toISOString();

  it('lists bookings and cancels an eligible booking after confirmation', async () => {
    const user = userEvent.setup();

    mockedBookingService.getMyBookings.mockResolvedValueOnce([
      {
        _id: 'bk-101',
        user: 'u1',
        event: {
          _id: 'evt-1',
          eventCode: 'FEST-1',
          name: 'Sunburn Goa',
          description: 'Festival',
          venue: 'Vagator',
          category: 'Festival',
          dateTime: futureDate,
          price: 2000,
          totalSeats: 500,
          availableSeats: 400,
          imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
          isFeatured: true,
          createdAt: futureDate,
          updatedAt: futureDate,
        },
        tickets: 2,
        ticketPriceAtBooking: 2000,
        totalAmount: 4000,
        status: 'CONFIRMED',
        bookedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);

    mockedBookingService.cancelBooking.mockResolvedValueOnce({
      _id: 'bk-101',
      user: 'u1',
      event: null,
      tickets: 2,
      ticketPriceAtBooking: 2000,
      totalAmount: 4000,
      status: 'CANCELLED',
      bookedAt: new Date().toISOString(),
      cancelledAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <MyBookingsPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Sunburn Goa')).toBeInTheDocument();
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cancel booking/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /yes, cancel booking/i }));

    await waitFor(() => {
      expect(mockedBookingService.cancelBooking).toHaveBeenCalledWith('bk-101');
      expect(screen.getByText('CANCELLED')).toBeInTheDocument();
    });
  });
});
