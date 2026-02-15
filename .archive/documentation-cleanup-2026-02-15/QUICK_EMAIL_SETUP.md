# Quick Email Setup - Using Your Gmail

**Your Email**: abdulkarimsingir@gmail.com  
**Status**: Ready to configure  
**Time Required**: 5 minutes

## Step 1: Log into Brevo

1. Go to https://app.brevo.com/
2. Log in with your Brevo account credentials
   - If you don't remember your login, use "Forgot Password"
   - Or check the email you used to sign up for Brevo

## Step 2: Verify Your Gmail as Sender

### Option A: Quick Verification (Recommended)

1. In Brevo dashboard, click on your profile (top right)
2. Go to **Senders & IP** → **Senders**
3. Click **"Add a Sender"** button
4. Enter:
   - **Email**: `abdulkarimsingir@gmail.com`
   - **Name**: `PawsConnect Kenya` (or your name)
5. Click **"Add"**
6. Brevo will send a verification email to `abdulkarimsingir@gmail.com`
7. Check your Gmail inbox (or spam folder)
8. Click the verification link in the email
9. Done! ✅

### Option B: If You Can't Find the Senders Section

1. Look for **"Settings"** in the left sidebar
2. Click **"Senders, Domains & Dedicated IPs"**
3. Click **"Senders"** tab
4. Follow steps 3-9 from Option A above

## Step 3: Test Email Sending

Once verified, test that emails work:

### Test from Brevo Dashboard:
1. In Brevo, go to **"Transactional"** → **"Templates"**
2. Click **"Send a test email"**
3. Enter your email: `abdulkarimsingir@gmail.com`
4. Click Send
5. Check your Gmail - you should receive it within seconds

### Test from Your Application:
```bash
# Start your backend
cd backend
npm run dev

# Try one of these:
# 1. Register a new user (will send verification email)
# 2. Use "Forgot Password" (will send reset email)
# 3. The email will be sent to the user's email address
```

## Step 4: Verify It's Working

Check your application logs:
```bash
# In a new terminal, watch the logs
cd backend
tail -f logs/combined.log | grep "email"

# You should see:
# "Brevo email service initialized" - on startup
# "Email sent via Brevo" - when email is sent
```

## What Happens Now?

Once your Gmail is verified in Brevo:

✅ **Verification Emails**: New users get OTP codes  
✅ **Password Resets**: Users can reset passwords  
✅ **Notifications**: Application updates, donation confirmations  
✅ **All Emails**: Sent from `abdulkarimsingir@gmail.com`

## Important Notes

### About Using Gmail as Sender:

**Pros:**
- ✅ Quick to set up (just verify)
- ✅ No domain needed
- ✅ Works immediately
- ✅ Perfect for development/testing

**Cons:**
- ⚠️ Emails come from your personal Gmail
- ⚠️ Users see your personal email
- ⚠️ Not professional for production

**Recommendation:**
- Use Gmail for now (development/testing)
- When you register `pawsconnect.ke`, switch to `noreply@pawsconnect.ke`
- Brevo makes it easy to add new senders later

### Switching to Domain Email Later:

When you get your domain:
1. Add new sender in Brevo: `noreply@pawsconnect.ke`
2. Verify it (Brevo will guide you)
3. Update `.env`: `EMAIL_FROM=noreply@pawsconnect.ke`
4. Restart your app
5. Done! No code changes needed

## Troubleshooting

### "I can't find the verification email"
- Check your Gmail spam folder
- Check "Promotions" or "Updates" tabs in Gmail
- Wait a few minutes and check again
- Try resending from Brevo dashboard

### "Verification link doesn't work"
- Make sure you're logged into Brevo
- Try copying the link and pasting in a new browser tab
- Clear your browser cache
- Try a different browser

### "I don't remember my Brevo login"
- Go to https://app.brevo.com/
- Click "Forgot Password"
- Enter the email you used to sign up
- Follow the reset instructions

### "I never signed up for Brevo"
- You must have an account (you have an API key)
- Try logging in with `abdulkarimsingir@gmail.com`
- Or check other emails you might have used
- Worst case: create a new account (free)

## Quick Commands Reference

```bash
# Start backend server
cd backend
npm run dev

# Watch email logs
tail -f backend/logs/combined.log | grep "email"

# Test build
npm run build

# Run tests
npm test
```

## Current Configuration

Your `.env` file is set to:
```env
EMAIL_SERVICE=brevo
EMAIL_API_KEY=xkeysib-3077ae54cb9a610f9b553ce86885b923616078c34678d0d0ec89447ccd73fad0-VIDhPuPrkZjluhICi
EMAIL_FROM=abdulkarimsingir@gmail.com
```

## Summary

**What you need to do:**
1. ✅ Log into Brevo (https://app.brevo.com/)
2. ✅ Add `abdulkarimsingir@gmail.com` as a sender
3. ✅ Click verification link in your Gmail
4. ✅ Test sending an email
5. ✅ Start your app and test registration

**Time needed:** 5 minutes  
**Difficulty:** Easy  
**Cost:** Free (300 emails/day)

---

**Need Help?** 
- Brevo Support: https://help.brevo.com/
- Check logs: `tail -f backend/logs/combined.log`
- All email templates are ready to use!

Once you verify your Gmail in Brevo, everything will work automatically! 🚀
