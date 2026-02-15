# OAuth Setup Guide for PawsConnect Kenya

## Issue Fixed ✅

The "MissingSecret" error has been resolved by creating the `frontend/.env.local` file with the required `AUTH_SECRET` and `NEXTAUTH_SECRET` environment variables.

## Current Status

- ✅ NextAuth.js secret configured
- ✅ Frontend server running on http://localhost:3001
- ✅ Backend server running on http://localhost:3000
- ✅ OAuth providers: Google and Facebook (widely used in Kenya)
- ⚠️ OAuth providers need real credentials for production use

## OAuth Provider Setup

To enable social login, you need to obtain OAuth credentials from each provider and update the `.env.local` file.

### 1. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure OAuth consent screen:
   - **User Type**: Choose "External"
   - Add app name, support email, and developer contact
   - Add authorized domains
6. Add authorized redirect URI: `http://localhost:3001/api/auth/callback/google`
7. Copy Client ID and Client Secret to `.env.local`:
   ```
   GOOGLE_CLIENT_ID=your-actual-google-client-id
   GOOGLE_CLIENT_SECRET=your-actual-google-client-secret
   ```

### 2. Facebook OAuth Setup

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app or select existing one
3. Add "Facebook Login" product
4. **App Settings -> Basic**:
   - **Display Name**: `PawsConnect Kenya`
   - **App Domains**: `localhost`
   - **Privacy Policy URL**: `http://localhost:3001/privacy`
   - **Terms of Service URL**: `http://localhost:3001/terms`
   - **User Data Deletion**: Select **Data deletion instructions URL** and enter `http://localhost:3001/privacy#deletion`
   - **Category**: `Lifestyle` or `Pets`
   - **Contact Email**: your email
5. **Facebook Login -> Settings**:
   - Add Authorized OAuth Redirect URI: `http://localhost:3001/api/auth/callback/facebook`
6. Copy App ID and App Secret to `.env.local`:
   ```
   FACEBOOK_CLIENT_ID=your-actual-facebook-app-id
   FACEBOOK_CLIENT_SECRET=your-actual-facebook-app-secret
   ```

## Development vs Production

### Development (Current Setup)
- Using placeholder OAuth credentials
- Social login buttons will show but won't work until real credentials are added
- Email/password authentication works without OAuth setup

### Production Setup
1. Generate a secure secret for `AUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```
2. Update `NEXTAUTH_URL` to your production domain
3. Add production callback URLs to each OAuth provider
4. Use environment variables or secrets management for credentials

## Testing OAuth Integration

### Without Real Credentials (Current State)
- Social login buttons appear on login page
- Clicking them will show configuration errors
- Email/password login works normally

### With Real Credentials
1. Update `.env.local` with real OAuth credentials
2. Restart the frontend server:
   ```bash
   npm run dev
   ```
3. Navigate to http://localhost:3001/auth/login
4. Click on any social provider button
5. Complete OAuth flow with the provider
6. User will be created with OAuth profile data

## Environment Variables Reference

### Required (Already Set)
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=pawsconnect-dev-secret-key-change-in-production-2024
AUTH_SECRET=pawsconnect-dev-secret-key-change-in-production-2024
```

### Optional (OAuth Providers)
```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FACEBOOK_CLIENT_ID=your-facebook-client-id
FACEBOOK_CLIENT_SECRET=your-facebook-client-secret
```

## Callback URLs for Each Provider

When configuring OAuth apps, use these callback URLs:

- **Google**: `http://localhost:3001/api/auth/callback/google`
- **Facebook**: `http://localhost:3001/api/auth/callback/facebook`

For production, replace `http://localhost:3001` with your actual domain.

## Troubleshooting

### "MissingSecret" Error
✅ **Fixed** - This was caused by missing `AUTH_SECRET` in environment variables.

### OAuth Provider Not Working
- Verify credentials are correct in `.env.local`
- Check callback URLs match exactly
- Ensure OAuth app is not in development/sandbox mode
- Restart frontend server after changing `.env.local`

### Session Issues
- Clear browser cookies
- Check `NEXTAUTH_URL` matches your current URL
- Verify `AUTH_SECRET` is set and consistent

## Security Notes

⚠️ **Important Security Considerations:**

1. Never commit `.env.local` to version control
2. Use different secrets for development and production
3. Rotate secrets regularly in production
4. Use HTTPS in production (required by most OAuth providers)
5. Implement rate limiting on authentication endpoints
6. Monitor for suspicious OAuth activity

## Next Steps

1. ✅ Server configuration fixed
2. ⏭️ Obtain OAuth credentials from providers (optional for testing)
3. ⏭️ Update `.env.local` with real credentials
4. ⏭️ Test social login flows
5. ⏭️ Configure production environment variables

## Current Server Status

Both servers are running and ready for testing:

- **Frontend**: http://localhost:3001 ✅
- **Backend**: http://localhost:3000 ✅
- **Auth Secret**: Configured ✅
- **OAuth Providers**: Awaiting credentials ⚠️

You can now test the application. Email/password authentication will work immediately. Social login will require OAuth credentials from the respective providers.
