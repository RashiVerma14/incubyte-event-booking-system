import { Request, Response } from 'express';
import { adminService } from '../services/admin.service';
import { asyncHandler } from '../utils/asyncHandler';

export const getStats = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const stats = await adminService.getDashboardStats();
  res.status(200).json({
    success: true,
    data: stats,
  });
});

export const getAdminEvents = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;

  const result = await adminService.getAllEvents({ page, limit, q });
  res.status(200).json({
    success: true,
    data: { events: result.events },
    meta: result.meta,
  });
});

export const getAdminBookings = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const result = await adminService.getAllBookings({ page, limit, status });
  res.status(200).json({
    success: true,
    data: { bookings: result.bookings },
    meta: result.meta,
  });
});
