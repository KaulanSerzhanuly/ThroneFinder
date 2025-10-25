import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { AuthRequest } from '../types/index.js';

export const reviewValidation = {
  create: [
    body('bathroomId').notEmpty().withMessage('Bathroom ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').notEmpty().withMessage('Comment is required'),
  ],
};

export class ReviewController {
  /**
   * Get all reviews for a bathroom
   */
  static async getByBathroom(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { bathroomId } = req.params;

      const reviews = await prisma.review.findMany({
        where: { bathroomId },
        orderBy: [
          { helpful: 'desc' },
          { createdAt: 'desc' },
        ],
      });

      res.json(reviews);
    } catch (error) {
      console.error('Get reviews error:', error);
      res.status(500).json({ error: 'Failed to get reviews' });
    }
  }

  /**
   * Create a new review
   */
  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const userId = req.userId!;
      const { bathroomId, rating, comment } = req.body;

      // Verify bathroom exists
      const bathroom = await prisma.bathroom.findUnique({
        where: { id: bathroomId },
      });

      if (!bathroom) {
        res.status(404).json({ error: 'Bathroom not found' });
        return;
      }

      // Get user info
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true },
      });

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // Check if user already reviewed this bathroom
      const existingReview = await prisma.review.findFirst({
        where: {
          bathroomId,
          userId,
        },
      });

      if (existingReview) {
        res.status(400).json({ error: 'You have already reviewed this bathroom' });
        return;
      }

      // Create review
      const review = await prisma.review.create({
        data: {
          bathroomId,
          userId,
          userName: user.name || user.email.split('@')[0],
          rating,
          comment,
        },
      });

      // Update bathroom average cleanliness
      const allReviews = await prisma.review.findMany({
        where: { bathroomId },
      });

      const avgRating = Math.round(
        allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      );

      await prisma.bathroom.update({
        where: { id: bathroomId },
        data: { cleanliness: avgRating },
      });

      res.status(201).json({
        message: 'Review created successfully',
        review,
      });
    } catch (error) {
      console.error('Create review error:', error);
      res.status(500).json({ error: 'Failed to create review' });
    }
  }

  /**
   * Update a review
   */
  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const { rating, comment } = req.body;

      // Verify review belongs to user
      const existingReview = await prisma.review.findFirst({
        where: { id, userId },
      });

      if (!existingReview) {
        res.status(404).json({ error: 'Review not found' });
        return;
      }

      // Update review
      const review = await prisma.review.update({
        where: { id },
        data: {
          rating: rating !== undefined ? rating : existingReview.rating,
          comment: comment !== undefined ? comment : existingReview.comment,
        },
      });

      // Update bathroom average cleanliness
      const allReviews = await prisma.review.findMany({
        where: { bathroomId: existingReview.bathroomId },
      });

      const avgRating = Math.round(
        allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      );

      await prisma.bathroom.update({
        where: { id: existingReview.bathroomId },
        data: { cleanliness: avgRating },
      });

      res.json({
        message: 'Review updated successfully',
        review,
      });
    } catch (error) {
      console.error('Update review error:', error);
      res.status(500).json({ error: 'Failed to update review' });
    }
  }

  /**
   * Delete a review
   */
  static async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;

      // Verify review belongs to user
      const review = await prisma.review.findFirst({
        where: { id, userId },
      });

      if (!review) {
        res.status(404).json({ error: 'Review not found' });
        return;
      }

      await prisma.review.delete({
        where: { id },
      });

      // Update bathroom average cleanliness
      const allReviews = await prisma.review.findMany({
        where: { bathroomId: review.bathroomId },
      });

      if (allReviews.length > 0) {
        const avgRating = Math.round(
          allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
        );

        await prisma.bathroom.update({
          where: { id: review.bathroomId },
          data: { cleanliness: avgRating },
        });
      } else {
        // Reset to default if no reviews
        await prisma.bathroom.update({
          where: { id: review.bathroomId },
          data: { cleanliness: 3 },
        });
      }

      res.json({ message: 'Review deleted successfully' });
    } catch (error) {
      console.error('Delete review error:', error);
      res.status(500).json({ error: 'Failed to delete review' });
    }
  }

  /**
   * Mark review as helpful
   */
  static async markHelpful(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const review = await prisma.review.findUnique({
        where: { id },
      });

      if (!review) {
        res.status(404).json({ error: 'Review not found' });
        return;
      }

      await prisma.review.update({
        where: { id },
        data: { helpful: review.helpful + 1 },
      });

      res.json({ message: 'Review marked as helpful' });
    } catch (error) {
      console.error('Mark helpful error:', error);
      res.status(500).json({ error: 'Failed to mark review as helpful' });
    }
  }

  /**
   * Get user's reviews
   */
  static async getUserReviews(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;

      const reviews = await prisma.review.findMany({
        where: { userId },
        include: {
          bathroom: {
            select: {
              id: true,
              name: true,
              address: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json(reviews);
    } catch (error) {
      console.error('Get user reviews error:', error);
      res.status(500).json({ error: 'Failed to get user reviews' });
    }
  }
}