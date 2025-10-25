import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { calculateDistance } from '../utils/distance.js';
import { BathroomQuery } from '../types/index.js';

export const bathroomValidation = {
  create: [
    body('name').notEmpty().withMessage('Name is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
    body('type').isIn(['public', 'restaurant', 'gas_station', 'mall', 'park', 'cafe']).withMessage('Valid type required'),
    body('cleanliness').optional().isInt({ min: 1, max: 5 }).withMessage('Cleanliness must be 1-5'),
  ],
};

export class BathroomController {
  /**
   * Get all bathrooms with optional filtering and geolocation
   */
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const {
        lat,
        lng,
        radius = '10',
        type,
        minCleanliness,
        accessibility,
        babyChanging,
        requiresPurchase,
      } = req.query as BathroomQuery;

      // Build where clause
      const where: any = {};

      if (type && type !== 'all') {
        where.type = type;
      }

      if (minCleanliness) {
        where.cleanliness = { gte: parseInt(minCleanliness, 10) };
      }

      if (accessibility === 'true') {
        where.accessibility = true;
      }

      if (babyChanging === 'true') {
        where.babyChanging = true;
      }

      if (requiresPurchase !== undefined) {
        where.requiresPurchase = requiresPurchase === 'true';
      }

      // Get bathrooms
      let bathrooms = await prisma.bathroom.findMany({
        where,
        include: {
          reviews: {
            orderBy: [
              { helpful: 'desc' },
              { createdAt: 'desc' },
            ],
            take: 5, // Only include top 5 reviews
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      // If location provided, filter by radius and add distance
      if (lat && lng) {
        const userLat = parseFloat(lat);
        const userLng = parseFloat(lng);
        const maxRadius = parseFloat(radius);

        bathrooms = bathrooms
          .map((bathroom) => ({
            ...bathroom,
            distance: calculateDistance(userLat, userLng, bathroom.lat, bathroom.lng),
          }))
          .filter((bathroom) => bathroom.distance <= maxRadius)
          .sort((a, b) => a.distance - b.distance);
      }

      res.json(bathrooms);
    } catch (error) {
      console.error('Get bathrooms error:', error);
      res.status(500).json({ error: 'Failed to get bathrooms' });
    }
  }

  /**
   * Get bathroom by ID
   */
  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const bathroom = await prisma.bathroom.findUnique({
        where: { id },
        include: {
          reviews: {
            orderBy: [
              { helpful: 'desc' },
              { createdAt: 'desc' },
            ],
          },
        },
      });

      if (!bathroom) {
        res.status(404).json({ error: 'Bathroom not found' });
        return;
      }

      res.json(bathroom);
    } catch (error) {
      console.error('Get bathroom error:', error);
      res.status(500).json({ error: 'Failed to get bathroom' });
    }
  }

  /**
   * Create new bathroom
   */
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const {
        name,
        address,
        lat,
        lng,
        type,
        cleanliness = 3,
        accessibility = false,
        babyChanging = false,
        requiresPurchase = false,
        notes,
      } = req.body;

      const bathroom = await prisma.bathroom.create({
        data: {
          name,
          address,
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          type,
          cleanliness,
          accessibility,
          babyChanging,
          requiresPurchase,
          notes,
        },
      });

      res.status(201).json({
        message: 'Bathroom created successfully',
        bathroom,
      });
    } catch (error) {
      console.error('Create bathroom error:', error);
      res.status(500).json({ error: 'Failed to create bathroom' });
    }
  }

  /**
   * Update bathroom
   */
  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Convert numeric strings to numbers if present
      if (updateData.lat) updateData.lat = parseFloat(updateData.lat);
      if (updateData.lng) updateData.lng = parseFloat(updateData.lng);
      if (updateData.cleanliness) updateData.cleanliness = parseInt(updateData.cleanliness, 10);

      const bathroom = await prisma.bathroom.update({
        where: { id },
        data: updateData,
      });

      res.json({
        message: 'Bathroom updated successfully',
        bathroom,
      });
    } catch (error) {
      console.error('Update bathroom error:', error);
      res.status(500).json({ error: 'Failed to update bathroom' });
    }
  }

  /**
   * Delete bathroom
   */
  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await prisma.bathroom.delete({
        where: { id },
      });

      res.json({ message: 'Bathroom deleted successfully' });
    } catch (error) {
      console.error('Delete bathroom error:', error);
      res.status(500).json({ error: 'Failed to delete bathroom' });
    }
  }

  /**
   * Search bathrooms by name or address
   */
  static async search(req: Request, res: Response): Promise<void> {
    try {
      const { q } = req.query;

      if (!q || typeof q !== 'string') {
        res.status(400).json({ error: 'Search query required' });
        return;
      }

      const bathrooms = await prisma.bathroom.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { address: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 20,
      });

      res.json(bathrooms);
    } catch (error) {
      console.error('Search bathrooms error:', error);
      res.status(500).json({ error: 'Failed to search bathrooms' });
    }
  }
}