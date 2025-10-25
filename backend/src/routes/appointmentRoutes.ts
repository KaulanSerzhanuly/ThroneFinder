import { Router } from 'express';
import { AppointmentController, appointmentValidation } from '../controllers/appointmentController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All appointment routes require authentication
router.use(authenticate);

router.get('/', AppointmentController.getAll);
router.get('/upcoming', AppointmentController.getUpcoming);
router.get('/history', AppointmentController.getHistory);
router.get('/:id', AppointmentController.getById);
router.post('/', appointmentValidation.create, AppointmentController.create);
router.put('/:id', AppointmentController.update);
router.delete('/:id', AppointmentController.delete);

export default router;