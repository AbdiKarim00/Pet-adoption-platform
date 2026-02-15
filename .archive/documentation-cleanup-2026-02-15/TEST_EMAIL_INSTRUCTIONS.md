# Email Testing Instructions

## Quick Test (Recommended)

### Option 1: Test Single Email

This sends one verification email to your Gmail:

```bash
cd backend
npx ts-node test-single-email.ts
```

**What you'll see:**
```
🚀 Sending test verification email...

To: abdulkarimsingir@gmail.com
Type: Verification Email (OTP)

✅ Email sent successfully!

📧 Check your Gmail inbox for the verification email
📝 Also check backend/logs/combined.log for details
```

**Then check:**
1. Your Gmail inbox (abdulkarimsingir@gmail.com)
2. Logs: `tail -f backend/logs/combined.log | grep "email"`

---

### Option 2: Test All Email Types

This sends 5 different test emails:

```bash
cd backend
npx ts-node test-email.ts
```

**What you'll see:**
```
=== Email Service Test ===

1. Testing Verification Email...
   Result: ✅ SUCCESS

2. Testing Password Reset Email...
   Result: ✅ SUCCESS

3. Testing Application Status Email (Approved)...
   Result: ✅ SUCCESS

4. Testing Donation Confirmation Email...
   Result: ✅ SUCCESS

5. Testing Generic Notification Email...
   Result: ✅ SUCCESS

=== Test Complete ===
```

**You'll receive 5 emails:**
1. Verification email with OTP code
2. Password reset email with link
3. Application approved notification
4. Donation confirmation receipt
5. New pet match notification

---

## Watch Logs in Real-Time

In a separate terminal, watch the logs:

```bash
cd backend
tail -f logs/combined.log | grep "email"
```

**What you should see:**
```
info: Brevo email service initialized
info: Email sent via Brevo
{
  "service": "email",
  "provider": "brevo",
  "to": "abdulkarimsingir@gmail.com",
  "subject": "Welcome to PawsConnect - Verify your email"
}
```

---

## If Email Sending Fails

### Error: "Sender not verified"

**You'll see in logs:**
```
error: Brevo email failed
{
  "error": "Sender email not verified"
}
```

**Solution:**
1. Log into https://app.brevo.com/
2. Go to Senders & IP → Senders
3. Verify `abdulkarimsingir@gmail.com`
4. Run the test again

### Error: "Invalid API key"

**You'll see in logs:**
```
error: Brevo email failed
{
  "error": "Invalid API key"
}
```

**Solution:**
1. Check your API key in Brevo dashboard
2. Update `.env` file with correct key
3. Run the test again

### Error: "Network error"

**You'll see in logs:**
```
error: Failed to send email
{
  "error": "Network request failed"
}
```

**Solution:**
1. Check your internet connection
2. Try again in a few seconds
3. Check Brevo status: https://status.brevo.com/

---

## Test via API Endpoints

### Test User Registration (Sends Verification Email)

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!",
    "name": "Test User",
    "role": "adopter"
  }'
```

**Expected:**
- User created
- Verification email sent to test@example.com
- Check logs for email sending confirmation

### Test Password Reset (Sends Reset Email)

```bash
curl -X POST http://localhost:3000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

**Expected:**
- Password reset email sent
- Check logs for email sending confirmation

---

## Checking Email Delivery

### 1. Check Gmail Inbox
- Open https://mail.google.com/
- Log in with abdulkarimsingir@gmail.com
- Look for emails from "PawsConnect Kenya" or your sender name
- Check spam folder if not in inbox

### 2. Check Brevo Dashboard
- Log into https://app.brevo.com/
- Go to Statistics → Email
- See sent emails count
- Check delivery status

### 3. Check Application Logs
```bash
# View all email-related logs
grep "email" backend/logs/combined.log

# View only successful sends
grep "Email sent via Brevo" backend/logs/combined.log

# View only errors
grep "email failed" backend/logs/combined.log
```

---

## Expected Log Output

### Successful Email Send:
```json
{
  "level": "info",
  "message": "Email sent via Brevo",
  "service": "email",
  "provider": "brevo",
  "to": "abdulkarimsingir@gmail.com",
  "subject": "Welcome to PawsConnect - Verify your email",
  "timestamp": "2026-02-14T08:30:00.000Z"
}
```

### Failed Email Send:
```json
{
  "level": "error",
  "message": "Brevo email failed",
  "service": "email",
  "provider": "brevo",
  "to": "abdulkarimsingir@gmail.com",
  "subject": "Welcome to PawsConnect - Verify your email",
  "error": "Sender email not verified",
  "timestamp": "2026-02-14T08:30:00.000Z"
}
```

---

## Troubleshooting Checklist

Before running tests, verify:

- [ ] Brevo API key is correct in `.env`
- [ ] EMAIL_SERVICE is set to "brevo"
- [ ] EMAIL_FROM is set to "abdulkarimsingir@gmail.com"
- [ ] Sender email is verified in Brevo dashboard
- [ ] Internet connection is working
- [ ] Backend can be built: `npm run build`
- [ ] No TypeScript errors

---

## Quick Commands Reference

```bash
# Test single email
npx ts-node test-single-email.ts

# Test all email types
npx ts-node test-email.ts

# Watch logs
tail -f logs/combined.log | grep "email"

# Check if Brevo is initialized
grep "Brevo email service initialized" logs/combined.log

# Count successful emails
grep -c "Email sent via Brevo" logs/combined.log

# View last 20 email logs
grep "email" logs/combined.log | tail -20
```

---

## What Success Looks Like

✅ **In Terminal:**
```
✅ Email sent successfully!
```

✅ **In Logs:**
```
info: Email sent via Brevo
```

✅ **In Gmail:**
- Email received within 1-2 minutes
- From: abdulkarimsingir@gmail.com
- Subject: "Welcome to PawsConnect - Verify your email"
- Contains 6-digit OTP code

✅ **In Brevo Dashboard:**
- Email count increases
- Shows as "Delivered"

---

## Next Steps After Successful Test

Once emails are working:

1. ✅ Test user registration flow
2. ✅ Test password reset flow
3. ✅ Test notification emails
4. ✅ Monitor delivery rates in Brevo
5. ✅ Consider domain email when ready

---

**Ready to test?** Run: `npx ts-node test-single-email.ts`
