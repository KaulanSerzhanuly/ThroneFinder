import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { AuthRequest } from '../types/index.js';

export const appointmentValidation = {
  create: [
    body('bathroomId').notEmpty().withMessage('Bathroom ID is required'),
    body('scheduledTime').isISO8601().withMessage('Valid scheduled time required'),
    body('duration').optional().isInt({ min: 5, max: 120 }).withMessage('Duration must be 5-120 minutes'),
    body('phoneNumber').optional().isMobilePhone('any').withMessage('Valid phone number required'),
    body('notifyBefore').optional().isInt({ min: 5, max: 60 }).withMessage('Notify before must be 5-60 minutes'),
  ],
};

export class AppointmentController {
  /**
   * Get all appointments for the authenticated user
   */
  static async getAll(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;
      const { status } = req.query;

      const where: any = { userId };
      if (status && typeof status === 'string') {
        where.status = status;
      }

      const appointments = await prisma.appointment.findMany({
        where,
        include: {
          bathroom: true,
        },
        orderBy: { scheduledTime: 'asc' },
      });

      res.json(appointments);
    } catch (error) {
      console.error('Get appointments error:', error);
      res.status(500).json({ error: 'Failed to get appointments' });
    }
  }

  /**
   * Get appointment by ID
   */
  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;

      const appointment = await prisma.appointment.findFirst({
        where: {
          id,
          userId,
        },
        include: {
          bathroom: true,
        },
      });

      if (!appointment) {
        res.status(404).json({ error: 'Appointment not found' });
        return;
      }

      res.json(appointment);
    } catch (error) {
      console.error('Get appointment error:', error);
      res.status(500).json({ error: 'Failed to get appointment' });
    }
  }

  /**
   * Create new appointment
   */
  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const userId = req.userId!;
      const {
        bathroomId,
        scheduledTime,
        duration = 15,
        phoneNumber,
        notifyBefore,
      } = req.body;

      // Verify bathroom exists
      const bathroom = await prisma.bathroom.findUnique({
        where: { id: bathroomId },
      });

      if (!bathroom) {
        res.status(404).json({ error: 'Bathroom not found' });
        return;
      }

      // Check if scheduled time is in the future
      const scheduledDate = new Date(scheduledTime);
      if (scheduledDate <= new Date()) {
        res.status(400).json({ error: 'Scheduled time must be in the future' });
        return;
      }

      // Create appointment
      const appointment = await prisma.appointment.create({
        data: {
          userId,
          bathroomId,
          scheduledTime: scheduledDate,
          duration,
          phoneNumber,
          notifyBefore,
          status: 'upcoming',
        },
        include: {
          bathroom: true,
        },
      });

      res.status(201).json({
        message: 'Appointment created successfully',
        appointment,
      });
    } catch (error) {
      console.error('Create appointment error:', error);
      res.status(500).json({ error: 'Failed to create appointment' });
    }
  }

  /**
   * Update appointment
   */
  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const { scheduledTime, duration, phoneNumber, notifyBefore } = req.body;

      // Verify appointment belongs to user
      const existingAppointment = await prisma.appointment.findFirst({
        where: { id, userId },
      });

      if (!existingAppointment) {
        res.status(404).json({ error: 'Appointment not found' });
        return;
      }

      // Prepare update data
      const updateData: any = {};
      if (scheduledTime) {
        const scheduledDate = new Date(scheduledTime);
        if (scheduledDate <= new Date()) {
          res.status(400).json({ error: 'Scheduled time must be in the future' });
          return;
        }
        updateData.scheduledTime = scheduledDate;
      }
      if (duration !== undefined) updateData.duration = duration;
      if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber;
      if (notifyBefore !== undefined) updateData.notifyBefore = notifyBefore;

      const appointment = await prisma.appointment.update({
        where: { id },
        data: updateData,
        include: {
          bathroom: true,
        },
      });

      res.json({
        message: 'Appointment updated successfully',
        appointment,
      });
    } catch (error) {
      console.error('Update appointment error:', error);
      res.status(500).json({ error: 'Failed to update appointment' });
    }
  }

  /**
   * Delete appointment
   */
  static async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;
      const { id } = req.params;

      // Verify appointment belongs to user
      const appointment = await prisma.appointment.findFirst({
        where: { id, userId },
      });

      if (!appointment) {
        res.status(404).json({ error: 'Appointment not found' });
        return;
      }

      await prisma.appointment.delete({
        where: { id },
      });

      res.json({ message: 'Appointment deleted successfully' });
    } catch (error) {
      console.error('Delete appointment error:', error);
      res.status(500).json({ error: 'Failed to delete appointment' });
    }
  }

  /**
   * Get upcoming appointments
   */
  static async getUpcoming(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;

      const appointments = await prisma.appointment.findMany({
        where: {
          userId,
          status: {
            in: ['upcoming', 'active'],
          },
          scheduledTime: {
            gte: new Date(),
          },
        },
        include: {
          bathroom: true,
        },
        orderBy: { scheduledTime: 'asc' },
      });

      res.json(appointments);
    } catch (error) {
      console.error('Get upcoming appointments error:', error);
      res.status(500).json({ error: 'Failed to get upcoming appointments' });
    }
  }

  /**
   * Get appointment history
   */
  static async getHistory(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId!;

      const appointments = await prisma.appointment.findMany({
        where: {
          userId,
          status: {
            in: ['completed', 'missed'],
          },
        },
        include: {
          bathroom: true,
        },
        orderBy: { scheduledTime: 'desc' },
        take: 50,
      });

      res.json(appointments);
    } catch (error) {
      console.error('Get appointment history error:', error);
      res.status(500).json({ error: 'Failed to get appointment history' });
    }
  }
}