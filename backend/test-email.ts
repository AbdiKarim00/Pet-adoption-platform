/**
 * Email Service Test Script
 * 
 * Tests all email functionality:
 * - Verification emails
 * - Password reset emails
 * - Notification emails
 * - Application status emails
 * - Donation confirmation emails
 */

import EmailService from './src/services/email.service';

async function testEmailService() {
  console.log('\n=== Email Service Test ===\n');

  // Test 1: Verification Email
  console.log('1. Testing Verification Email...');
  try {
    const success1 = await EmailService.sendVerificationEmail(
      'abdulkarimsingir@gmail.com',
      'Abdul Karim',
      '123456'
    );
    console.log(`   Result: ${success1 ? '✅ SUCCESS' : '❌ FAILED'}`);
  } catch (error) {
    console.log(`   Result: ❌ ERROR - ${(error as Error).message}`);
  }

  // Wait a bit between emails
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 2: Password Reset Email
  console.log('\n2. Testing Password Reset Email...');
  try {
    const success2 = await EmailService.sendPasswordResetEmail(
      'abdulkarimsingir@gmail.com',
      'Abdul Karim',
      'http://localhost:3000/auth/reset-password?token=test-token-123'
    );
    console.log(`   Result: ${success2 ? '✅ SUCCESS' : '❌ FAILED'}`);
  } catch (error) {
    console.log(`   Result: ❌ ERROR - ${(error as Error).message}`);
  }

  // Wait a bit between emails
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 3: Application Status Email (Approved)
  console.log('\n3. Testing Application Status Email (Approved)...');
  try {
    const success3 = await EmailService.sendApplicationStatusEmail(
      'abdulkarimsingir@gmail.com',
      'Abdul Karim',
      'Fluffy the Cat',
      'approved',
      'Your application was excellent!'
    );
    console.log(`   Result: ${success3 ? '✅ SUCCESS' : '❌ FAILED'}`);
  } catch (error) {
    console.log(`   Result: ❌ ERROR - ${(error as Error).message}`);
  }

  // Wait a bit between emails
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 4: Donation Confirmation Email
  console.log('\n4. Testing Donation Confirmation Email...');
  try {
    const success4 = await EmailService.sendDonationConfirmationEmail(
      'abdulkarimsingir@gmail.com',
      'Abdul Karim',
      500.00,
      'Happy Paws Shelter',
      'TXN-TEST-123456'
    );
    console.log(`   Result: ${success4 ? '✅ SUCCESS' : '❌ FAILED'}`);
  } catch (error) {
    console.log(`   Result: ❌ ERROR - ${(error as Error).message}`);
  }

  // Wait a bit between emails
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 5: Generic Notification Email
  console.log('\n5. Testing Generic Notification Email...');
  try {
    const success5 = await EmailService.sendNotificationEmail(
      'abdulkarimsingir@gmail.com',
      'New Pet Match Available',
      'A new cat matching your preferences is now available for adoption!'
    );
    console.log(`   Result: ${success5 ? '✅ SUCCESS' : '❌ FAILED'}`);
  } catch (error) {
    console.log(`   Result: ❌ ERROR - ${(error as Error).message}`);
  }

  console.log('\n=== Test Complete ===\n');
  console.log('Check your email (abdulkarimsingir@gmail.com) for 5 test emails.');
  console.log('Also check the logs in backend/logs/combined.log\n');
}

// Run the test
testEmailService()
  .then(() => {
    console.log('✅ All tests completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Test failed:', error);
    process.exit(1);
  });
