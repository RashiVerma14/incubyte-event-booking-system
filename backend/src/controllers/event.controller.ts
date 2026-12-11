import { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { asyncHandler } from '../utils/asyncHandler';
import { SearchEventsQuery } from '../validators/event.validator';

export const createEvent = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.createEvent(req.body);
  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data: { event },
  });
});

export const listEvents = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const query = req.query as unknown as SearchEventsQuery;
  const result = await eventService.listUpcomingEvents(query);
  res.status(200).json({
    success: true,
    data: { events: result.events },
    meta: result.meta,
  });
});

export const searchEvents = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const query = req.query as unknown as SearchEventsQuery;
  const result = await eventService.searchUpcomingEvents(query);
  res.status(200).json({
    success: true,
    data: { events: result.events },
    meta: result.meta,
  });
});

export const getEventById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.getEventById(String(req.params.id));
  res.status(200).json({
    success: true,
    data: { event },
  });
});

export const updateEvent = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.updateEvent(String(req.params.id), req.body);
  res.status(200).json({
    success: true,
    message: 'Event updated successfully',
    data: { event },
  });
});

export const addEventSeats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.addSeats(String(req.params.id), req.body.seats);
  res.status(200).json({
    success: true,
    message: 'Seats added successfully',
    data: { event },
  });
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await eventService.deleteEvent(String(req.params.id));
  res.status(200).json({
    success: true,
    message: 'Event deleted successfully',
  });
});
