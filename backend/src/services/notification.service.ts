/**
 * Notification Service
 * 
 * Handles multi-channel notification delivery (email and in-platform alerts)
 * 
 * Requirements: 7.2, 10.1, 10.2, 10.3, 10.4, 10.5
 */

import { NotificationModel } from '../models/notification.model';
import { NotificationType, CreateNotificationData } from '../types/notification';
import { DonationWithDetails } from '../types/donation';
import { ApplicationWithDetails } from '../types/application';
import Logger from '../utils/logger';
import EmailService from './email.service';

export class NotificationService {
  /**
   * Create notification and optionally send email
   * Requirement 10.5: Multi-channel notification support
   */
  private static async createNotification(
    data: CreateNotificationData,
    userEmail?: string
  ): Promise<void> {
    // Create in-platform notification
    await NotificationModel.create(data);

    // Send email if requested and email is provided
    if (data.sent_via_email && userEmail) {
      try {
        await EmailService.sendNotificationEmail(userEmail, data.title, data.message);
      } catch (error) {
        Logger.error('Failed to send notification email', {
          service: 'notification',
          to: userEmail,
          title: data.title,
          error: (error as Error).message,
        });
        // Don't throw - notification was created in database
      }
    }
  }

  /**
   * Send application status change notification to adopter
   * Requirement 10.1: Notify adopter when application status changes
   */
  static async sendApplicationStatusNotification(
    application: ApplicationWithDetails,
    status: string
  ): Promise<void> {
    const title = `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`;
    const message = status === 'approved'
      ? `Congratulations! Your application for ${application.pet_name} has been approved. The shelter will contact you soon.`
      : `Your application for ${application.pet_name} has been ${status}. ${application.review_reason || ''}`;

    // Create in-platform notification
    await NotificationModel.create({
      user_id: application.adopter_id,
      notification_type: NotificationType.APPLICATION_STATUS,
      title,
      message,
      related_entity_type: 'application',
      related_entity_id: application.id,
      sent_via_email: true
    });

    // Send email with enhanced template
    try {
      await EmailService.sendApplicationStatusEmail(
        application.adopter_email,
        application.adopter_name,
        application.pet_name,
        status,
        application.review_reason
      );
    } catch (error) {
      Logger.error('Failed to send application status email', {
        service: 'notification',
        applicationId: application.id,
        status,
        error: (error as Error).message,
      });
    }
  }

  /**
   * Send new application notification to shelter
   * Requirement 10.2: Notify shelter when new application is submitted
   */
  static async sendNewApplicationNotification(
    application: ApplicationWithDetails,
    shelterUserId: string,
    shelterEmail: string
  ): Promise<void> {
    const title = 'New Adoption Application';
    const message = `${application.adopter_name} has submitted an application for ${application.pet_name}. Please review the application in your dashboard.`;

    await this.createNotification(
      {
        user_id: shelterUserId,
        notification_type: NotificationType.NEW_APPLICATION,
        title,
        message,
        related_entity_type: 'application',
        related_entity_id: application.id,
        sent_via_email: true
      },
      shelterEmail
    );
  }

  /**
   * Send donation confirmation to donor
   * Requirement 7.2: Send confirmation to donor after successful donation
   */
  static async sendDonationConfirmation(donation: DonationWithDetails): Promise<void> {
    if (donation.is_anonymous || !donation.donor_id) {
      // Don't send notification for anonymous donations
      return;
    }

    const title = 'Donation Confirmation';
    const message = `Thank you for your donation of KES ${donation.amount.toFixed(2)} to ${donation.recipient_name}. Transaction ID: ${donation.transaction_id}`;

    // Create in-platform notification
    await NotificationModel.create({
      user_id: donation.donor_id,
      notification_type: NotificationType.DONATION_RECEIVED,
      title,
      message,
      related_entity_type: 'donation',
      related_entity_id: donation.id,
      sent_via_email: true
    });

    // Send email with enhanced template
    try {
      await EmailService.sendDonationConfirmationEmail(
        donation.donor_email!,
        donation.donor_name!,
        donation.amount,
        donation.recipient_name,
        donation.transaction_id || 'PENDING'
      );
    } catch (error) {
      Logger.error('Failed to send donation confirmation email', {
        service: 'notification',
        donationId: donation.id,
        error: (error as Error).message,
      });
    }
  }

  /**
   * Send donation receipt to receiving shelter
   * Requirement 7.2: Send receipt notification to receiving shelter
   */
  static async sendDonationReceipt(donation: DonationWithDetails): Promise<void> {
    const donorInfo = donation.is_anonymous ? 'an anonymous donor' : donation.donor_name;
    const title = 'Donation Received';
    const message = `You have received a donation of KES ${donation.net_amount.toFixed(2)} from ${donorInfo}. Transaction ID: ${donation.transaction_id}`;

    await this.createNotification(
      {
        user_id: donation.recipient_user_id,
        notification_type: NotificationType.DONATION_RECEIVED,
        title,
        message,
        related_entity_type: 'donation',
        related_entity_id: donation.id,
        sent_via_email: true
      },
      donation.recipient_email
    );
  }

  /**
   * Send notification for anonymous donation
   * Requirement 7.4: Handle anonymous donations appropriately
   */
  static async sendAnonymousDonationReceipt(donation: DonationWithDetails): Promise<void> {
    // For anonymous donations, only send receipt to shelter (not donor)
    await this.sendDonationReceipt(donation);
  }

  /**
   * Send matching pet notification to user
   * Requirement 10.4: Notify user when matching pet becomes available
   */
  static async sendMatchingPetNotification(
    userId: string,
    userEmail: string,
    petName: string,
    petId: string
  ): Promise<void> {
    const title = 'New Pet Match';
    const message = `A new pet matching your preferences is now available: ${petName}. Check it out on the platform!`;

    await this.createNotification(
      {
        user_id: userId,
        notification_type: NotificationType.MATCHING_PET,
        title,
        message,
        related_entity_type: 'pet_listing',
        related_entity_id: petId,
        sent_via_email: true
      },
      userEmail
    );
  }

  /**
   * Send system notification to user
   * Requirement 10.5: Support system notifications
   */
  static async sendSystemNotification(
    userId: string,
    title: string,
    message: string,
    sendEmail: boolean = false,
    userEmail?: string
  ): Promise<void> {
    await this.createNotification(
      {
        user_id: userId,
        notification_type: NotificationType.SYSTEM,
        title,
        message,
        sent_via_email: sendEmail
      },
      sendEmail ? userEmail : undefined
    );
  }
}
