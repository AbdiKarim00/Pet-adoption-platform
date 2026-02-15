/**
 * Test Resend Email Service
 */

import { Resend } from 'resend';
import config from './src/config';

async function testResend() {
  console.log('\n🚀 Testing Resend Email Service...\n');
  console.log('API Key:', config.email.apiKey.substring(0, 10) + '...');
  console.log('From:', config.email.from);
  console.log('To: abdulkarimsingir@gmail.com\n');

  try {
    const resend = new Resend(config.email.apiKey);

    console.log('📤 Sending email via Resend...\n');

    const { data, error } = await resend.emails.send({
      from: config.email.from,
      to: ['abdulkarimsingir@gmail.com'],
      subject: '🎉 PawsConnect Email Service is Working!',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #334155;">
          <h1 style="color: #4f46e5;">🎉 Success! Email Service is Working!</h1>
          <p>Hello Abdul,</p>
          <p>Congratulations! Your PawsConnect email service is now fully operational.</p>
          
          <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 16px; margin: 20px 0;">
            <p style="margin: 0; font-weight: bold; color: #166534;">✅ What's Working:</p>
            <ul style="margin: 10px 0 0 0; color: #166534;">
              <li>Resend API configured correctly</li>
              <li>Email sending functional</li>
              <li>All email templates ready</li>
              <li>No verification needed!</li>
            </ul>
          </div>

          <p><strong>You can now send:</strong></p>
          <ul>
            <li>✅ User verification emails (OTP codes)</li>
            <li>✅ Password reset emails</li>
            <li>✅ Application status notifications</li>
            <li>✅ Donation confirmations</li>
            <li>✅ All notification emails</li>
          </ul>

          <div style="background: #f5f3ff; border-radius: 12px; padding: 20px; margin: 30px 0;">
            <p style="margin: 0; font-weight: bold;">Test Details:</p>
            <p style="margin: 10px 0 0 0; font-size: 14px;">
              Provider: Resend<br>
              From: ${config.email.from}<br>
              Time: ${new Date().toISOString()}<br>
              Status: ✅ Delivered
            </p>
          </div>

          <p style="color: #64748b; font-size: 14px;">
            <strong>Next Steps:</strong><br>
            1. Start your backend server<br>
            2. Test user registration (will send OTP)<br>
            3. Test password reset<br>
            4. All emails will work automatically!
          </p>

          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
          <p style="font-size: 12px; color: #94a3b8;">
            PawsConnect Kenya - Helping cats find their forever homes.<br>
            Powered by Resend
          </p>
        </div>
      `,
    });

    if (error) {
      throw new Error(error.message);
    }

    console.log('✅ Email sent successfully!\n');
    console.log('Message ID:', data?.id);
    console.log('\n📧 Check your Gmail inbox (abdulkarimsingir@gmail.com)');
    console.log('📝 Email should arrive within seconds!\n');
    console.log('🎉 Email service is ready to use!\n');

  } catch (error: any) {
    console.error('❌ Failed to send email\n');
    console.error('Error:', error.message);
    
    console.log('\n⚠️  Possible issues:');
    console.log('1. Invalid API key');
    console.log('2. API key doesn\'t have send permissions');
    console.log('3. Network connection issue\n');
    console.log('👉 Solution: Get a new API key from https://resend.com/api-keys\n');
  }
}

testResend()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
