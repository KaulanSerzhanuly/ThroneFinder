import cron from 'node-cron';
import prisma from '../config/database.js';
import { TwilioService } from './twilioService.js';
import { config } from '../config/env.js';

export class NotificationService {
  private static checkInterval: NodeJS.Timeout | null = null;

  /**
   * Start the notification checking service
   */
  static start(): void {
    if (this.checkInterval) {
      console.log('Notification service already running');
      return;
    }

    console.log('Starting notification service...');
    
    // Check every 30 seconds (or configured interval)
    this.checkInterval = setInterval(
      () => this.checkAppointments(),
      config.reminderCheckInterval
    );

    // Also run immediately on start
    this.checkAppointments();
  }

  /**
   * Stop the notification checking service
   */
  static stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
      console.log('Notification service stopped');
    }
  }

  /**
   * Check all appointments and send notifications as needed
   */
  private static async checkAppointments(): Promise<void> {
    try {
      const now = new Date();
      
      // Get all upcoming and active appointments
      const appointments = await prisma.appointment.findMany({
        where: {
          status: {
            in: ['upcoming', 'active', 'late'],
          },
        },
        include: {
          bathroom: true,
          user: true,
        },
      });

      for (const appointment of appointments) {
        const scheduledTime = new Date(appointment.scheduledTime);
        const endTime = new Date(scheduledTime.getTime() + appointment.duration * 60000);
        const lateThreshold = new Date(scheduledTime.getTime() + 5 * 60000); // 5 min grace
        const fiveMinBeforeEnd = new Date(endTime.getTime() - 5 * 60000);

        // Check for reminder notification
        if (appointment.notifyBefore && appointment.status === 'upcoming') {
          const reminderTime = new Date(scheduledTime.getTime() - appointment.notifyBefore * 60000);
          const alreadySent = await this.hasNotificationBeenSent(appointment.id, 'reminder');
          
          if (now >= reminderTime && now < scheduledTime && !alreadySent) {
            await this.sendNotification(
              appointment,
              'reminder',
              `⏰ Reminder: Your throne time at ${appointment.bathroom.name} starts in ${appointment.notifyBefore} minutes! Get ready! 🚽`
            );
          }
        }

        // Check for starting notification
        const alreadySentStarting = await this.hasNotificationBeenSent(appointment.id, 'starting');
        if (now >= scheduledTime && now < lateThreshold && !alreadySentStarting) {
          await this.sendNotification(
            appointment,
            'starting',
            `🚨 TIME TO GO! Your appointment at ${appointment.bathroom.name} is NOW! Don't hold it in! 💩`
          );
          
          // Update status to active
          await prisma.appointment.update({
            where: { id: appointment.id },
            data: { status: 'active' },
          });
        }

        // Check for late notification
        const alreadySentLate = await this.hasNotificationBeenSent(appointment.id, 'late');
        if (now >= lateThreshold && now < endTime && !alreadySentLate) {
          await this.sendNotification(
            appointment,
            'late',
            `💣 OH NO! You're late to ${appointment.bathroom.name}! Someone else might have BOMBED it by now! 🤢`
          );
          
          // Update status to late
          await prisma.appointment.update({
            where: { id: appointment.id },
            data: { status: 'late' },
          });
        }

        // Check for ending notification
        const alreadySentEnding = await this.hasNotificationBeenSent(appointment.id, 'ending');
        if (now >= fiveMinBeforeEnd && now < endTime && !alreadySentEnding) {
          await this.sendNotification(
            appointment,
            'ending',
            `⏳ Heads up! Your throne time at ${appointment.bathroom.name} ends in 5 minutes! Wrap it up! 🧻`
          );
        }

        // Check for finished notification
        const alreadySentFinished = await this.hasNotificationBeenSent(appointment.id, 'finished');
        if (now >= endTime && !alreadySentFinished) {
          await this.sendNotification(
            appointment,
            'finished',
            `✅ Time's up at ${appointment.bathroom.name}! Hope it was a successful mission! 🏆`
          );
          
          // Update status to completed or missed
          const newStatus = appointment.status === 'late' ? 'missed' : 'completed';
          await prisma.appointment.update({
            where: { id: appointment.id },
            data: { status: newStatus },
          });
        }
      }
    } catch (error) {
      console.error('Error checking appointments:', error);
    }
  }

  /**
   * Check if a notification has already been sent
   */
  private static async hasNotificationBeenSent(
    appointmentId: string,
    type: string
  ): Promise<boolean> {
    const notification = await prisma.notification.findFirst({
      where: {
        appointmentId,
        type: type as any,
      },
    });
    return !!notification;
  }

  /**
   * Send a notification and record it
   */
  private static async sendNotification(
    appointment: any,
    type: 'reminder' | 'starting' | 'late' | 'ending' | 'finished',
    message: string
  ): Promise<void> {
    const phoneNumber = appointment.phoneNumber || appointment.user.phoneNumber;
    
    if (!phoneNumber) {
      console.warn(`No phone number for appointment ${appointment.id}`);
      return;
    }

    // Send SMS via Twilio
    const sent = await TwilioService.sendSMS(phoneNumber, message);

    // Record notification in database
    await prisma.notification.create({
      data: {
        appointmentId: appointment.id,
        userId: appointment.userId,
        phoneNumber,
        message,
        type,
        status: sent ? 'sent' : 'failed',
        sentAt: sent ? new Date() : null,
      },
    });
  }
}