/**
 * Unified Email Service
 * 
 * Supports multiple email providers:
 * - Resend (production) - 100 emails/day free, no verification needed
 * - SMTP/Nodemailer (development with MailHog)
 * 
 * Automatically selects provider based on configuration
 */

import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import config from '../config';
import Logger from '../utils/logger';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

class EmailService {
  private static resendConfigured = false;
  private static resendClient: Resend | null = null;
  private static smtpTransporter: nodemailer.Transporter | null = null;

  /**
   * Initialize email service based on configuration
   */
  static initialize(): void {
    const service = config.email.service.toLowerCase();

    // Initialize Resend if API key is provided
    if (config.email.apiKey && service === 'resend') {
      try {
        this.resendClient = new Resend(config.email.apiKey);
        this.resendConfigured = true;
        Logger.info('Resend email service initialized', {
          service: 'email',
          provider: 'resend',
        });
      } catch (error) {
        Logger.error('Failed to initialize Resend', {
          service: 'email',
          error: (error as Error).message,
        });
      }
    }

    // Initialize SMTP transporter for development or fallback
    if (config.email.host) {
      try {
        this.smtpTransporter = nodemailer.createTransport({
          host: config.email.host,
          port: config.email.port,
          secure: config.email.port === 465, // true for 465, false for other ports
          auth: config.email.user ? {
            user: config.email.user,
            pass: config.email.pass,
          } : undefined,
        });
        Logger.info('SMTP email service initialized', {
          service: 'email',
          provider: 'smtp',
          host: config.email.host,
          port: config.email.port,
        });
      } catch (error) {
        Logger.error('Failed to initialize SMTP transporter', {
          service: 'email',
          error: (error as Error).message,
        });
      }
    }
  }

  /**
   * Send email using configured provider
   */
  static async send(options: EmailOptions): Promise<boolean> {
    const from = options.from || config.email.from;

    try {
      // Try Resend first if configured
      if (this.resendConfigured && config.env === 'production') {
        return await this.sendViaResend({ ...options, from });
      }

      // Fall back to SMTP for development
      if (this.smtpTransporter) {
        return await this.sendViaSMTP({ ...options, from });
      }

      // No email service configured - log warning
      Logger.warn('No email service configured - email not sent', {
        service: 'email',
        to: options.to,
        subject: options.subject,
        environment: config.env,
      });

      // In development, this is acceptable (emails go to MailHog or logs)
      // In production, this should be caught by monitoring
      return config.env !== 'production';
    } catch (error) {
      Logger.error('Failed to send email', {
        service: 'email',
        to: options.to,
        subject: options.subject,
        error: (error as Error).message,
        stack: (error as Error).stack,
      });
      return false;
    }
  }

  /**
   * Send email via Resend
   */
  private static async sendViaResend(options: EmailOptions): Promise<boolean> {
    if (!this.resendClient) {
      throw new Error('Resend client not initialized');
    }

    try {
      const { data, error } = await this.resendClient.emails.send({
        from: options.from!,
        to: [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text || this.htmlToText(options.html),
      });

      if (error) {
        throw new Error(error.message);
      }

      Logger.info('Email sent via Resend', {
        service: 'email',
        provider: 'resend',
        to: options.to,
        subject: options.subject,
        messageId: data?.id,
      });

      return true;
    } catch (error: any) {
      Logger.error('Resend email failed', {
        service: 'email',
        provider: 'resend',
        to: options.to,
        subject: options.subject,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Send email via SMTP (Nodemailer)
   */
  private static async sendViaSMTP(options: EmailOptions): Promise<boolean> {
    if (!this.smtpTransporter) {
      throw new Error('SMTP transporter not initialized');
    }

    try {
      const info = await this.smtpTransporter.sendMail({
        from: options.from!,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || this.htmlToText(options.html),
      });

      Logger.info('Email sent via SMTP', {
        service: 'email',
        provider: 'smtp',
        to: options.to,
        subject: options.subject,
        messageId: info.messageId,
      });

      return true;
    } catch (error) {
      Logger.error('SMTP email failed', {
        service: 'email',
        provider: 'smtp',
        to: options.to,
        subject: options.subject,
        error: (error as Error).message,
      });
      throw error;
    }
  }

  /**
   * Simple HTML to text conversion
   */
  private static htmlToText(html: string): string {
    return html
      .replace(/<style[^>]*>.*<\/style>/gm, '')
      .replace(/<script[^>]*>.*<\/script>/gm, '')
      .replace(/<[^>]+>/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Send verification email with OTP
   */
  static async sendVerificationEmail(
    email: string,
    name: string,
    otp: string
  ): Promise<boolean> {
    const subject = 'Welcome to PawsConnect - Verify your email';
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #334155;">
        <h1 style="color: #4f46e5;">Welcome to the family!</h1>
        <p>Hello ${name},</p>
        <p>We're so excited to have you join PawsConnect. To get started and help our feline friends, please enter this 6-digit verification code:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 30px 0; color: #4f46e5; background: #f5f3ff; padding: 20px; border-radius: 12px; text-align: center;">
          ${otp}
        </div>
        <p>This code will expire in 15 minutes.</p>
        <p>If you didn't create an account, you can safely ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">PawsConnect Kenya - Helping cats find their forever homes.</p>
      </div>
    `;

    return await this.send({ to: email, subject, html });
  }

  /**
   * Send password reset email
   */
  static async sendPasswordResetEmail(
    email: string,
    name: string,
    resetUrl: string
  ): Promise<boolean> {
    const subject = 'Reset your PawsConnect password';
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #334155;">
        <h1 style="color: #4f46e5;">Password Reset Request</h1>
        <p>Hello ${name},</p>
        <p>We received a request to reset your password for your PawsConnect account. Click the button below to choose a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #4f46e5; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">Reset Password</a>
        </div>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, you can safely ignore this email. Your password will remain unchanged.</p>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 30px;">If the button doesn't work, copy and paste this link into your browser:</p>
        <p style="font-size: 12px; color: #64748b; word-break: break-all;">${resetUrl}</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">PawsConnect Kenya - Helping cats find their forever homes.</p>
      </div>
    `;

    return await this.send({ to: email, subject, html });
  }

  /**
   * Send notification email
   */
  static async sendNotificationEmail(
    email: string,
    title: string,
    message: string
  ): Promise<boolean> {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #334155;">
        <h1 style="color: #4f46e5;">${title}</h1>
        <p>${message}</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">PawsConnect Kenya - Helping cats find their forever homes.</p>
      </div>
    `;

    return await this.send({ to: email, subject: title, html });
  }

  /**
   * Send application status notification
   */
  static async sendApplicationStatusEmail(
    email: string,
    adopterName: string,
    petName: string,
    status: string,
    reviewReason?: string
  ): Promise<boolean> {
    const subject = `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`;
    const statusColor = status === 'approved' ? '#10b981' : status === 'rejected' ? '#ef4444' : '#f59e0b';
    const statusMessage = status === 'approved'
      ? `Congratulations! Your application for ${petName} has been approved. The shelter will contact you soon.`
      : `Your application for ${petName} has been ${status}. ${reviewReason || ''}`;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #334155;">
        <h1 style="color: ${statusColor};">${subject}</h1>
        <p>Hello ${adopterName},</p>
        <p>${statusMessage}</p>
        ${status === 'approved' ? `
          <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 16px; margin: 20px 0;">
            <p style="margin: 0; font-weight: bold; color: #166534;">Next Steps:</p>
            <ul style="margin: 10px 0 0 0; color: #166534;">
              <li>The shelter will contact you within 24-48 hours</li>
              <li>Prepare your home for your new companion</li>
              <li>Review the adoption agreement</li>
            </ul>
          </div>
        ` : ''}
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">PawsConnect Kenya - Helping cats find their forever homes.</p>
      </div>
    `;

    return await this.send({ to: email, subject, html });
  }

  /**
   * Send donation confirmation email
   */
  static async sendDonationConfirmationEmail(
    email: string,
    donorName: string,
    amount: number,
    recipientName: string,
    transactionId: string
  ): Promise<boolean> {
    const subject = 'Donation Confirmation - Thank You!';
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #334155;">
        <h1 style="color: #4f46e5;">Thank You for Your Donation!</h1>
        <p>Hello ${donorName},</p>
        <p>Thank you for your generous donation to ${recipientName}. Your support helps us continue our mission of helping cats find their forever homes.</p>
        <div style="background: #f5f3ff; border-radius: 12px; padding: 20px; margin: 30px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Amount:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right;">KES ${amount.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Recipient:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right;">${recipientName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Transaction ID:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right; font-family: monospace; font-size: 12px;">${transactionId}</td>
            </tr>
          </table>
        </div>
        <p>Your donation is tax-deductible. Please keep this email for your records.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">PawsConnect Kenya - Helping cats find their forever homes.</p>
      </div>
    `;

    return await this.send({ to: email, subject, html });
  }
}

// Initialize on module load
EmailService.initialize();

export default EmailService;
