import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { EventDetailsPage } from '../pages/EventDetailsPage';
import { bookingService, eventService } from '../services';

jest.mock('../hooks/useAuth');
jest.mock('../services', () => ({
  eventService: { getById: jest.fn() },
  bookingService: { bookTickets: jest.fn() },
  getApiErrorMessage: jest.fn((_err: unknown, fallback: string) => fallback),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedEventService = eventService as jest.Mocked<typeof eventService>;
const mockedBookingService = bookingService as jest.Mocked<typeof bookingService>;

describe('EventDetailsPage', () => {
  const futureDate = new Date(Date.now() + 7 * 86400000).toISOString();

  beforeEach(() => {
    mockedUseAuth.mockReturnValue({
      user: { id: 'u1', name: 'Test User', email: 'test@vybora.dev', role: 'USER' },
      token: 'jwt-token',
      isLoading: false,
      isAuthenticated: true,
      isAdmin: false,
      login: jest.fn(),
      register: jest.fn(),
      logout: jest.fn(),
    });
  });

  function renderPage() {
    return render(
      <MemoryRouter initialEntries={['/events/evt1']}>
        <ToastProvider>
          <Routes>
            <Route path="/events/:id" element={<EventDetailsPage />} />
            <Route path="/bookings" element={<div>My Bookings Destination</div>} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );
  }

  it('updates total price when ticket quantity changes and books tickets', async () => {
    const user = userEvent.setup();
    mockedEventService.getById.mockResolvedValueOnce({
      _id: 'evt1',
      eventCode: 'CON-01',
      name: 'Arijit Symphony',
      description: 'Live concert night',
      venue: 'Mumbai Stadium',
      category: 'Concert',
      dateTime: futureDate,
      price: 1500,
      totalSeats: 100,
      availableSeats: 50,
      imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
      isFeatured: true,
      createdAt: futureDate,
      updatedAt: futureDate,
    });

    mockedBookingService.bookTickets.mockResolvedValueOnce({
      _id: 'bk1',
      user: 'u1',
      event: null,
      tickets: 2,
      ticketPriceAtBooking: 1500,
      totalAmount: 3000,
      status: 'CONFIRMED',
      bookedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    renderPage();

    expect(await screen.findByText('Arijit Symphony')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /increase tickets/i }));

    expect(screen.getByText(/total \(2 tickets\)/i)).toBeInTheDocument();
    expect(screen.getByText(/3,000/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /book tickets/i }));

    await waitFor(() => {
      expect(mockedBookingService.bookTickets).toHaveBeenCalledWith('evt1', 2);
      expect(screen.getByText('My Bookings Destination')).toBeInTheDocument();
    });
  });

  it('disables booking when event is sold out', async () => {
    mockedEventService.getById.mockResolvedValueOnce({
      _id: 'evt1',
      eventCode: 'SOLD-01',
      name: 'Sold Out Show',
      description: 'No seats left',
      venue: 'Delhi Arena',
      category: 'Concert',
      dateTime: futureDate,
      price: 1000,
      totalSeats: 100,
      availableSeats: 0,
      imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
      isFeatured: false,
      createdAt: futureDate,
      updatedAt: futureDate,
    });

    renderPage();

    const soldOutBtn = await screen.findByRole('button', { name: /sold out/i });
    expect(soldOutBtn).toBeDisabled();
  });
});
