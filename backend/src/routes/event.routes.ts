import { Router } from 'express';
import { bookEventTickets } from '../controllers/booking.controller';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  getEventById,
  listEvents,
  searchEvents,
  updateEvent,
} from '../controllers/event.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { bookTicketsSchema } from '../validators/booking.validator';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from '../validators/event.validator';

const router = Router();

router.get('/', validateRequest(searchEventsQuerySchema), listEvents);
router.get('/search', validateRequest(searchEventsQuerySchema), searchEvents);
router.get('/:id', validateRequest(eventIdParamSchema), getEventById);

router.post('/:id/book', authenticate, validateRequest(bookTicketsSchema), bookEventTickets);
router.post(
  '/:id/add-seats',
  authenticate,
  authorizeRoles('ADMIN'),
  validateRequest(addSeatsSchema),
  addEventSeats,
);

router.post('/', authenticate, authorizeRoles('ADMIN'), validateRequest(createEventSchema), createEvent);
router.put(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  validateRequest(updateEventSchema),
  updateEvent,
);
router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  validateRequest(eventIdParamSchema),
  deleteEvent,
);

export default router;
