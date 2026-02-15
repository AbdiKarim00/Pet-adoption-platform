# Resend - Quick Email Setup (5 Minutes)

**Why Resend?**
- ✅ No sender verification needed for development
- ✅ 100 emails/day free (3,000/month)
- ✅ Modern, simple API
- ✅ Works immediately
- ✅ Built by developers, for developers

## Quick Setup (5 Minutes)

### Step 1: Sign Up (2 minutes)
1. Go to https://resend.com/
2. Click "Start Building" or "Sign Up"
3. Sign up with your GitHub account (fastest) or email
4. Verify your email if needed

### Step 2: Get API Key (1 minute)
1. After login, you'll see the dashboard
2. Click "API Keys" in the left sidebar
3. Click "Create API Key"
4. Name it: "PawsConnect Development"
5. Copy the API key (starts with `re_`)
6. **Important**: Save it now - you can't see it again!

### Step 3: Configure Your App (1 minute)
Update your `backend/.env` file:

```env
EMAIL_SERVICE=resend
EMAIL_API_KEY=re_your_api_key_here
EMAIL_FROM=onboarding@resend.dev
```

**Note**: Resend provides `onboarding@resend.dev` for testing - no verification needed!

### Step 4: Test (1 minute)
```bash
cd backend
npx ts-node test-resend-email.ts
```

Check your email - you should receive it instantly!

## For Production

When you're ready for production:

### Option 1: Use Your Domain (Recommended)
1. In Resend dashboard, click "Domains"
2. Click "Add Domain"
3. Enter your domain: `pawsconnect.ke`
4. Add the DNS records Resend provides
5. Wait for verification (usually 5-10 minutes)
6. Update `.env`: `EMAIL_FROM=noreply@pawsconnect.ke`

### Option 2: Keep Using Resend Domain
- You can keep using `onboarding@resend.dev`
- Works fine, but less professional
- Good for MVP/testing

## Pricing

### Free Tier:
- 100 emails/day
- 3,000 emails/month
- All features included
- No credit card required

### Paid Plans (if needed later):
- $20/month: 50,000 emails
- $80/month: 100,000 emails
- Custom: Higher volumes

## Why Resend is Better for You

**vs Brevo:**
- ✅ No sender verification needed
- ✅ Works immediately
- ✅ Simpler API
- ❌ Fewer free emails (100/day vs 300/day)

**vs SendGrid:**
- ✅ Modern, cleaner API
- ✅ Better developer experience
- ✅ Same free tier (100/day)
- ✅ Better documentation

## Next Steps

1. Sign up at https://resend.com/
2. Get your API key
3. Update `.env` with the key
4. Run the test script
5. Start building!

---

**Time to working emails**: 5 minutes  
**Difficulty**: Very Easy  
**Verification needed**: No (for development)
