# Brevo Email Service Setup Guide

**Date**: February 14, 2026  
**Provider**: Brevo (formerly Sendinblue)  
**Status**: ✅ CONFIGURED

## Your Current Configuration

You already have a Brevo API key! Here's how to use it:

### API Key Details
- **Provider**: Brevo/Sendinblue
- **API Key Format**: `xkeysib-...` ✅ (Valid format)
- **Free Tier**: 300 emails/day
- **Status**: Ready to use

### Current .env Configuration

Your `.env` file is already configured with:
```env
EMAIL_SERVICE=brevo
EMAIL_API_KEY=xkeysib-3077ae54cb9a610f9b553ce86885b923616078c34678d0d0ec89447ccd73fad0-VIDhPuPrkZjluhICi
EMAIL_FROM=noreply@pawsconnect.ke
```

## Important: Verify Your Sender Email

Before you can send emails, you need to verify your sender email address in Brevo:

### Step 1: Log into Brevo
1. Go to https://app.brevo.com/
2. Log in with your account credentials

### Step 2: Verify Sender Email
1. Navigate to **Senders & IP** → **Senders**
2. Click **Add a Sender**
3. Enter your email: `noreply@pawsconnect.ke` (or your actual domain email)
4. Brevo will send a verification email
5. Click the verification link in the email

### Step 3: Test Email Sending

Once verified, you can test email sending:

#### Option 1: Test from Brevo Dashboard
1. Go to **Campaigns** → **Transactional**
2. Click **Send a test email**
3. Enter your email address
4. Check if you receive it

#### Option 2: Test from Your Application
```bash
# Start your backend server
cd backend
npm run dev

# The email service will automatically use Brevo
# Try registering a new user or resetting a password
```

## Email Service Features

### What Works Now:
✅ Verification emails (OTP codes)  
✅ Password reset emails  
✅ Application status notifications  
✅ Donation confirmations  
✅ Generic notifications  

### Email Limits:
- **Free Tier**: 300 emails/day
- **Paid Plans**: Start at $25/month for 20,000 emails/month
- **No credit card required** for free tier

## Monitoring Your Emails

### Brevo Dashboard
1. Log into https://app.brevo.com/
2. Go to **Statistics** → **Email**
3. View:
   - Emails sent
   - Delivery rate
   - Open rate (if tracking enabled)
   - Bounce rate
   - Spam complaints

### Application Logs
Check your application logs for email sending status:
```bash
# View logs
tail -f backend/logs/combined.log | grep "email"

# Look for:
# - "Brevo email service initialized" (on startup)
# - "Email sent via Brevo" (successful sends)
# - "Brevo email failed" (errors)
```

## Troubleshooting

### Issue: "Sender not verified"
**Solution**: 
1. Go to Brevo dashboard → Senders & IP → Senders
2. Verify your sender email address
3. Wait for verification email and click the link

### Issue: "Invalid API key"
**Solution**:
1. Check your API key in Brevo dashboard
2. Regenerate if necessary
3. Update `.env` file with new key
4. Restart your application

### Issue: "Emails not arriving"
**Solution**:
1. Check spam folder
2. Verify sender email is verified in Brevo
3. Check Brevo dashboard for delivery status
4. Review application logs for errors

### Issue: "Daily limit exceeded"
**Solution**:
1. You've sent 300 emails today (free tier limit)
2. Wait until tomorrow (limit resets at midnight UTC)
3. Or upgrade to a paid plan for higher limits

## Production Deployment

### Before Going Live:

1. **Verify Domain** (Recommended):
   - Instead of single email verification
   - Verify your entire domain (pawsconnect.ke)
   - Better deliverability
   - Professional appearance
   - Follow Brevo's domain verification guide

2. **Set Up SPF/DKIM**:
   - Add DNS records provided by Brevo
   - Improves email deliverability
   - Reduces spam classification
   - Brevo provides exact DNS records to add

3. **Configure DMARC** (Optional but recommended):
   - Protects your domain from spoofing
   - Improves deliverability
   - Shows you're a legitimate sender

4. **Test Thoroughly**:
   - Send test emails to different providers (Gmail, Outlook, Yahoo)
   - Check spam scores
   - Verify all email types work
   - Test with real user flows

5. **Monitor Metrics**:
   - Set up alerts in Brevo for bounces
   - Monitor delivery rates
   - Track spam complaints
   - Review logs regularly

## Email Best Practices

### To Avoid Spam Filters:

1. **Use Verified Sender**: Always send from verified email/domain
2. **Avoid Spam Words**: Don't use "FREE", "URGENT", excessive caps
3. **Include Unsubscribe**: Add unsubscribe link (Brevo can auto-add)
4. **Authenticate Domain**: Set up SPF, DKIM, DMARC
5. **Monitor Bounces**: Remove invalid emails from your list
6. **Warm Up**: Start with low volume, gradually increase

### To Improve Deliverability:

1. **Clean Email List**: Only send to valid, opted-in addresses
2. **Consistent Sending**: Regular sending pattern (not sporadic)
3. **Engagement**: Track opens/clicks, remove inactive users
4. **Content Quality**: Professional, relevant content
5. **Sender Reputation**: Maintain low bounce/complaint rates

## Brevo Features You Can Use

### Free Tier Includes:
- ✅ 300 emails/day
- ✅ Transactional emails
- ✅ Email API
- ✅ SMTP relay
- ✅ Real-time statistics
- ✅ Contact management
- ✅ Email templates
- ✅ Delivery optimization

### Paid Features (if needed):
- Higher sending limits
- Marketing automation
- A/B testing
- Advanced segmentation
- Priority support
- Dedicated IP
- Remove Brevo branding

## Support Resources

### Brevo Documentation:
- API Docs: https://developers.brevo.com/
- Help Center: https://help.brevo.com/
- Status Page: https://status.brevo.com/

### PawsConnect Documentation:
- Email Service Implementation: `EMAIL_SERVICE_IMPLEMENTATION.md`
- Logging Guide: `LOGGING_GUIDE.md`
- Security Audit: `SECURITY_AUDIT_REPORT.md`

## Quick Reference

### Environment Variables:
```env
EMAIL_SERVICE=brevo                    # Use Brevo
EMAIL_API_KEY=xkeysib-...             # Your API key
EMAIL_FROM=noreply@pawsconnect.ke     # Verified sender
```

### Test Email Sending:
```typescript
import EmailService from './services/email.service';

// Send test email
await EmailService.send({
  to: 'test@example.com',
  subject: 'Test Email',
  html: '<p>This is a test</p>'
});
```

### Check Logs:
```bash
# Real-time logs
tail -f backend/logs/combined.log | grep "Brevo"

# Search for errors
grep "Brevo email failed" backend/logs/combined.log
```

## Summary

✅ **API Key**: Configured and ready  
✅ **Service**: Brevo initialized  
✅ **Templates**: All email types supported  
⚠️ **Action Required**: Verify sender email in Brevo dashboard  
✅ **Free Tier**: 300 emails/day  
✅ **Production Ready**: Yes (after sender verification)  

---

**Next Step**: Log into Brevo and verify your sender email address, then you're ready to send emails!
