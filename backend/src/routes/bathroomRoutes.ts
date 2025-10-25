import { Router } from 'express';
import { BathroomController, bathroomValidation } from '../controllers/bathroomController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/', BathroomController.getAll);
router.get('/search', BathroomController.search);
router.get('/:id', BathroomController.getById);

// Protected routes (require authentication)
router.post('/', authenticate, bathroomValidation.create, BathroomController.create);
router.put('/:id', authenticate, BathroomController.update);
router.delete('/:id', authenticate, BathroomController.delete);

export default router;