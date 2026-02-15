/**
 * Test Brevo Email Service Directly
 * This bypasses the environment check and tests Brevo directly
 */

import * as brevo from '@getbrevo/brevo';
import config from './src/config';

async function testBrevoDirectly() {
  console.log('\n🚀 Testing Brevo Email Service...\n');
  console.log('API Key:', config.email.apiKey.substring(0, 20) + '...');
  console.log('From:', config.email.from);
  console.log('To: abdulkarimsingir@gmail.com\n');

  try {
    // Initialize Brevo API
    const apiInstance = new brevo.TransactionalEmailsApi();
    apiInstance.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, config.email.apiKey);

    // Create email
    const sendSmtpEmail = new brevo.SendSmtpEmail();
    sendSmtpEmail.sender = { 
      email: config.email.from, 
      name: 'PawsConnect Kenya' 
    };
    sendSmtpEmail.to = [{ email: 'abdulkarimsingir@gmail.com' }];
    sendSmtpEmail.subject = 'Test Email from PawsConnect';
    sendSmtpEmail.htmlContent = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #334155;">
        <h1 style="color: #4f46e5;">🎉 Email Service Working!</h1>
        <p>Hello Abdul,</p>
        <p>This is a test email from your PawsConnect application.</p>
        <p>If you're reading this, it means:</p>
        <ul>
          <li>✅ Brevo API is configured correctly</li>
          <li>✅ Your sender email is verified</li>
          <li>✅ Email service is working</li>
        </ul>
        <div style="background: #f5f3ff; border-radius: 12px; padding: 20px; margin: 30px 0;">
          <p style="margin: 0; font-weight: bold;">Test Details:</p>
          <p style="margin: 10px 0 0 0; font-size: 14px;">
            Sent via: Brevo API<br>
            From: ${config.email.from}<br>
            Time: ${new Date().toISOString()}
          </p>
        </div>
        <p>You can now use all email features:</p>
        <ul>
          <li>User verification emails</li>
          <li>Password reset emails</li>
          <li>Application notifications</li>
          <li>Donation confirmations</li>
        </ul>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">PawsConnect Kenya - Helping cats find their forever homes.</p>
      </div>
    `;

    // Send email
    console.log('📤 Sending email via Brevo...\n');
    const result = await apiInstance.sendTransacEmail(sendSmtpEmail);

    console.log('✅ Email sent successfully!\n');
    console.log('Response:', JSON.stringify(result, null, 2));
    console.log('\n📧 Check your Gmail inbox (abdulkarimsingir@gmail.com)');
    console.log('📝 If you don\'t see it, check spam folder\n');

  } catch (error: any) {
    console.error('❌ Failed to send email\n');
    console.error('Error:', error.message);
    
    if (error.response) {
      console.error('Response:', error.response.text || error.response.body);
    }

    console.log('\n⚠️  Possible issues:');
    console.log('1. Sender email (abdulkarimsingir@gmail.com) not verified in Brevo');
    console.log('2. Invalid API key');
    console.log('3. Brevo account issue\n');
    console.log('👉 Next step: Log into https://app.brevo.com/ and verify your sender email\n');
  }
}

testBrevoDirectly()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
