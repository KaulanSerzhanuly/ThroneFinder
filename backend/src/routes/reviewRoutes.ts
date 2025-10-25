import { Router } from 'express';
import { ReviewController, reviewValidation } from '../controllers/reviewController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/bathroom/:bathroomId', ReviewController.getByBathroom);

// Protected routes (require authentication)
router.use(authenticate);

router.get('/my-reviews', ReviewController.getUserReviews);
router.post('/', reviewValidation.create, ReviewController.create);
router.put('/:id', ReviewController.update);
router.delete('/:id', ReviewController.delete);
router.post('/:id/helpful', ReviewController.markHelpful);

export default router;