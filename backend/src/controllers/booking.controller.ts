import { Request, Response } from 'express';
import { bookingService } from '../services/booking.service';
import { asyncHandler } from '../utils/asyncHandler';

export const bookEventTickets = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const booking = await bookingService.bookTickets(
    req.user!.id,
    String(req.params.id),
    req.body.tickets,
  );

  res.status(201).json({
    success: true,
    message: 'Booking confirmed successfully',
    data: { booking },
  });
});

export const getMyBookings = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const bookings = await bookingService.getMyBookings(req.user!.id);

  res.status(200).json({
    success: true,
    data: { bookings },
  });
});

export const cancelBooking = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const booking = await bookingService.cancelBooking(req.user!.id, String(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Booking cancelled and seats restored successfully',
    data: { booking },
  });
});
