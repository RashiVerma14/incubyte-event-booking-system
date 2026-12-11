import { Router } from 'express';
import { getAdminBookings, getAdminEvents, getStats } from '../controllers/admin.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/stats', getStats);
router.get('/events', getAdminEvents);
router.get('/bookings', getAdminBookings);

export default router;
