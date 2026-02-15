/**
 * Simple Email Test - Send One Verification Email
 */

import EmailService from './src/services/email.service';

async function sendTestEmail() {
  console.log('\n🚀 Sending test verification email...\n');
  console.log('To: abdulkarimsingir@gmail.com');
  console.log('Type: Verification Email (OTP)\n');

  try {
    const success = await EmailService.sendVerificationEmail(
      'abdulkarimsingir@gmail.com',
      'Abdul Karim Singir',
      '123456'
    );

    if (success) {
      console.log('✅ Email sent successfully!\n');
      console.log('📧 Check your Gmail inbox for the verification email');
      console.log('📝 Also check backend/logs/combined.log for details\n');
    } else {
      console.log('❌ Email failed to send\n');
      console.log('Check backend/logs/combined.log for error details\n');
    }
  } catch (error) {
    console.error('❌ Error sending email:', (error as Error).message);
    console.log('\nPossible reasons:');
    console.log('1. Sender email not verified in Brevo');
    console.log('2. Invalid API key');
    console.log('3. Network connection issue\n');
    console.log('Check backend/logs/combined.log for full error details\n');
  }
}

sendTestEmail()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
