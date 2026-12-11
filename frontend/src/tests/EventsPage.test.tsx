import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { EventsPage } from '../pages/EventsPage';
import { eventService } from '../services';

jest.mock('../services', () => ({
  eventService: {
    searchUpcoming: jest.fn(),
  },
  getApiErrorMessage: jest.fn((_err: unknown, fallback: string) => fallback),
}));

const mockedEventService = eventService as jest.Mocked<typeof eventService>;

describe('EventsPage', () => {
  const futureDate = new Date(Date.now() + 10 * 86400000).toISOString();

  beforeEach(() => {
    mockedEventService.searchUpcoming.mockReset();
  });

  it('renders upcoming events and filters by category pill', async () => {
    const user = userEvent.setup();

    mockedEventService.searchUpcoming
      .mockResolvedValueOnce({
        events: [
          {
            _id: 'e1',
            eventCode: 'CON-1',
            name: 'Arijit Symphony',
            description: 'Live concert',
            venue: 'Mumbai',
            category: 'Concert',
            dateTime: futureDate,
            price: 2999,
            totalSeats: 800,
            availableSeats: 640,
            imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
            isFeatured: true,
            createdAt: futureDate,
            updatedAt: futureDate,
          },
        ],
        meta: { page: 1, limit: 9, total: 1, totalPages: 1 },
      })
      .mockResolvedValueOnce({
        events: [],
        meta: { page: 1, limit: 9, total: 0, totalPages: 1 },
      });

    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Arijit Symphony')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sports' }));

    await waitFor(() => {
      expect(mockedEventService.searchUpcoming).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: 'Sports', page: 1 }),
      );
      expect(screen.getByText(/no matching events found/i)).toBeInTheDocument();
    });
  });
});
