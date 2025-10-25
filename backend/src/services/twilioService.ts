import twilio from 'twilio';
import { config } from '../config/env.js';

const client = config.twilio.accountSid && config.twilio.authToken
  ? twilio(config.twilio.accountSid, config.twilio.authToken)
  : null;

export class TwilioService {
  /**
   * Send SMS notification
   */
  static async sendSMS(to: string, message: string): Promise<boolean> {
    if (!client) {
      console.warn('Twilio not configured. SMS not sent:', { to, message });
      return false;
    }

    try {
      const result = await client.messages.create({
        body: message,
        from: config.twilio.phoneNumber,
        to: to,
      });

      console.log('SMS sent successfully:', result.sid);
      return true;
    } catch (error) {
      console.error('Failed to send SMS:', error);
      return false;
    }
  }

  /**
   * Send reminder notification
   */
  static async sendReminder(phoneNumber: string, bathroomName: string, minutesBefore: number): Promise<boolean> {
    const message = `⏰ Reminder: Your throne time at ${bathroomName} starts in ${minutesBefore} minutes! Get ready! 🚽`;
    return this.sendSMS(phoneNumber, message);
  }

  /**
   * Send starting notification
   */
  static async sendStarting(phoneNumber: string, bathroomName: string): Promise<boolean> {
    const message = `🚨 TIME TO GO! Your appointment at ${bathroomName} is NOW! Don't hold it in! 💩`;
    return this.sendSMS(phoneNumber, message);
  }

  /**
   * Send late notification
   */
  static async sendLate(phoneNumber: string, bathroomName: string): Promise<boolean> {
    const message = `💣 OH NO! You're late to ${bathroomName}! Someone else might have BOMBED it by now! 🤢`;
    return this.sendSMS(phoneNumber, message);
  }

  /**
   * Send ending notification
   */
  static async sendEnding(phoneNumber: string, bathroomName: string): Promise<boolean> {
    const message = `⏳ Heads up! Your throne time at ${bathroomName} ends in 5 minutes! Wrap it up! 🧻`;
    return this.sendSMS(phoneNumber, message);
  }

  /**
   * Send finished notification
   */
  static async sendFinished(phoneNumber: string, bathroomName: string): Promise<boolean> {
    const message = `✅ Time's up at ${bathroomName}! Hope it was a successful mission! 🏆`;
    return this.sendSMS(phoneNumber, message);
  }
}