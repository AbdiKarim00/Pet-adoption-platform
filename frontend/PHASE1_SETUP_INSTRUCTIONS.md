# Phase 1 Setup Instructions

## Quick Start

### 1. Install Dependencies (if needed)

```bash
cd frontend
npm install
```

### 2. Update Environment Variables

Copy the new `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` and update:
- `NEXT_PUBLIC_API_BASE_URL` - Your backend API URL
- `NEXTAUTH_SECRET` - Generate a secure secret (use `openssl rand -base64 32`)
- OAuth credentials (if using Google/Facebook login)

### 3. Install Pre-commit Hooks (Optional but Recommended)

```bash
# Install Husky and lint-staged
npm install --save-dev husky lint-staged

# Initialize Husky
npx husky init

# Create pre-commit hook
echo "npx lint-staged" > .husky/pre-commit
chmod +x .husky/pre-commit
```

Add to `package.json`:

```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

### 4. Verify Setup

```bash
# Check environment validation
npm run dev

# Should see no errors if .env.local is configured correctly
```

### 5. Test Error Boundary

Create a test component that throws an error to verify error boundary works:

```tsx
// Test in any page temporarily
function TestError() {
  throw new Error('Test error boundary');
  return null;
}
```

You should see the error fallback UI instead of a blank page.

---

## Backend Requirements

The backend must support the following for Phase 1 to work:

### 1. httpOnly Cookies

The backend should send session tokens as httpOnly cookies instead of in response body:

```typescript
// Backend example
res.cookie('session-token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
});
```

### 2. CORS Configuration

Update CORS to allow credentials:

```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
```

### 3. Error Response Format

Ensure backend returns errors in this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "User-friendly message",
    "details": {} // Optional
  }
}
```

---

## Migration Checklist

### Before Deployment:

- [ ] Update `.env.local` with new format
- [ ] Verify environment validation works
- [ ] Test authentication flow
- [ ] Test error boundaries
- [ ] Verify no console statements in production build
- [ ] Test API error handling
- [ ] Verify security headers in response
- [ ] Test OAuth login (if using)
- [ ] Coordinate with backend team on cookie support

### After Deployment:

- [ ] Monitor error rates
- [ ] Verify users can log in
- [ ] Check error boundary catches errors
- [ ] Verify security headers present
- [ ] Monitor performance impact

---

## Troubleshooting

### Environment Validation Fails

**Error:** "Environment validation failed: NEXT_PUBLIC_API_BASE_URL is required"

**Solution:** Ensure `.env.local` exists and has all required variables from `.env.example`

### OAuth Not Working

**Error:** "OAuth authentication error"

**Solution:** 
1. Verify OAuth credentials in `.env.local`
2. Ensure secrets are NOT prefixed with `NEXT_PUBLIC_`
3. Check OAuth callback URLs in provider console

### Users Can't Log In

**Error:** "Authentication failed"

**Solution:**
1. Verify backend supports httpOnly cookies
2. Check CORS configuration allows credentials
3. Verify `withCredentials: true` in API client

### Error Boundary Not Catching Errors

**Solution:**
1. Error boundaries only catch errors in child components
2. They don't catch errors in event handlers or async code
3. Use try-catch in event handlers and log with `logger.error()`

---

## Next Steps

After Phase 1 setup is complete:

1. **Phase 2:** Replace all console statements with logger
2. **Phase 2:** Update all API calls to use API_ENDPOINTS
3. **Phase 2:** Add input validation library
4. **Phase 3:** Add comprehensive tests

---

## Support

If you encounter issues:

1. Check this troubleshooting guide
2. Review `PHASE1_IMPLEMENTATION_SUMMARY.md`
3. Check error logs in browser console (development)
4. Contact the development team
