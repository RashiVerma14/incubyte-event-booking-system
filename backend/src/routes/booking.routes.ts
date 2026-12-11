import { Router } from 'express';
import { cancelBooking, getMyBookings } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { bookingIdParamSchema } from '../validators/booking.validator';

const router = Router();

router.use(authenticate);

router.get('/me', getMyBookings);
router.post('/:id/cancel', validateRequest(bookingIdParamSchema), cancelBooking);

export default router;
