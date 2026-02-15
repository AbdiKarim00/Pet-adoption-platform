import { VerificationModel } from '../models/verification.model';
import Logger from '../utils/logger';
import EmailService from './email.service';

export class AuthEmailService {
    /**
     * Generate a 6-digit OTP
     */
    static generateOTP(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Send verification email with OTP
     */
    static async sendVerificationEmail(userId: string, email: string, name: string): Promise<void> {
        const otp = this.generateOTP();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes expiry

        // Save token to database
        await VerificationModel.create(userId, otp, expiresAt);

        // Send via unified email service
        try {
            const success = await EmailService.sendVerificationEmail(email, name, otp);
            
            if (success) {
                Logger.info('Verification OTP sent successfully', {
                    service: 'auth-email',
                    to: email,
                    userId,
                });
            } else {
                Logger.error('Failed to send verification OTP', {
                    service: 'auth-email',
                    to: email,
                    userId,
                });
            }
        } catch (error: any) {
            Logger.error('Error sending verification email', {
                service: 'auth-email',
                error: error.message,
                to: email,
                userId,
            });
            throw error;
        }
    }

    /**
     * Send password reset email
     */
    static async sendPasswordResetEmail(email: string, name: string, token: string): Promise<void> {
        const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${token}`;

        try {
            const success = await EmailService.sendPasswordResetEmail(email, name, resetUrl);
            
            if (success) {
                Logger.info('Password reset link sent successfully', {
                    service: 'auth-email',
                    to: email,
                });
            } else {
                Logger.error('Failed to send password reset link', {
                    service: 'auth-email',
                    to: email,
                });
            }
        } catch (error: any) {
            Logger.error('Error sending password reset email', {
                service: 'auth-email',
                error: error.message,
                to: email,
            });
            throw error;
        }
    }
}
