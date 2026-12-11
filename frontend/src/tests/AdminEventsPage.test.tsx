import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AdminEventsPage } from '../pages/admin/AdminEventsPage';
import { adminService, eventService } from '../services';

jest.mock('../services', () => ({
  adminService: {
    getAllEvents: jest.fn(),
  },
  eventService: {
    create: jest.fn(),
    update: jest.fn(),
    addSeats: jest.fn(),
    remove: jest.fn(),
  },
  getApiErrorMessage: jest.fn((_err: unknown, fallback: string) => fallback),
}));

const mockedAdminService = adminService as jest.Mocked<typeof adminService>;
const mockedEventService = eventService as jest.Mocked<typeof eventService>;

describe('AdminEventsPage', () => {
  const futureDate = new Date(Date.now() + 8 * 86400000).toISOString();

  it('renders events table and confirms deletion via confirmation dialog', async () => {
    const user = userEvent.setup();
    const sampleEvent = {
      _id: 'evt-99',
      eventCode: 'ADM-01',
      name: 'Admin Summit',
      description: 'Tech summit event',
      venue: 'Hyderabad',
      category: 'Conference',
      dateTime: futureDate,
      price: 1200,
      totalSeats: 150,
      availableSeats: 150,
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
      isFeatured: false,
      createdAt: futureDate,
      updatedAt: futureDate,
    };

    mockedAdminService.getAllEvents
      .mockResolvedValueOnce({
        events: [sampleEvent],
        meta: { page: 1, limit: 15, total: 1, totalPages: 1 },
      })
      .mockResolvedValueOnce({
        events: [],
        meta: { page: 1, limit: 15, total: 0, totalPages: 1 },
      });

    mockedEventService.remove.mockResolvedValueOnce();

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminEventsPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Admin Summit')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete admin summit/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete event/i }));

    await waitFor(() => {
      expect(mockedEventService.remove).toHaveBeenCalledWith('evt-99');
    });
  });

  it('adds seats via the dedicated addSeats endpoint when submitting AddSeatsModal', async () => {
    const user = userEvent.setup();
    const sampleEvent = {
      _id: 'evt-100',
      eventCode: 'ADM-SEAT',
      name: 'Jazz Night',
      description: 'Live jazz event',
      venue: 'Pune',
      category: 'Concert',
      dateTime: futureDate,
      price: 900,
      totalSeats: 100,
      availableSeats: 60,
      imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800',
      isFeatured: false,
      createdAt: futureDate,
      updatedAt: futureDate,
    };

    mockedAdminService.getAllEvents
      .mockResolvedValueOnce({
        events: [sampleEvent],
        meta: { page: 1, limit: 15, total: 1, totalPages: 1 },
      })
      .mockResolvedValueOnce({
        events: [{ ...sampleEvent, totalSeats: 140, availableSeats: 100 }],
        meta: { page: 1, limit: 15, total: 1, totalPages: 1 },
      });

    mockedEventService.addSeats.mockResolvedValueOnce({
      ...sampleEvent,
      totalSeats: 140,
      availableSeats: 100,
    });

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminEventsPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Jazz Night')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add seats for jazz night/i }));
    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, '40');
    await user.click(screen.getByRole('button', { name: /add capacity/i }));

    await waitFor(() => {
      expect(mockedEventService.addSeats).toHaveBeenCalledWith('evt-100', 40);
    });
  });
});
