# API 404 Error - Fix Recommendations

**Date:** February 15, 2026  
**Status:** Analysis Complete - Ready for Implementation

---

## Issues Identified

### Issue 1: Missing `/api/organizations/my-organization` Endpoint

**Frontend Endpoint Definition:**
```typescript
MY_ORGANIZATION: '/api/organizations/my-organization',
```

**Backend Implementation:**
```typescript
router.get('/me', authenticate, ...)  // ← Uses '/me' not '/my-organization'
```

**Problem:** Frontend expects `/api/organizations/my-organization` but backend implements `/api/organizations/me`

**Impact:** Any frontend code calling `API_ENDPOINTS.ORGANIZATIONS.MY_ORGANIZATION` will get 404

**Fix Options:**

**Option A: Update Frontend (Recommended - Consistency)**
```typescript
// In frontend/src/lib/api-endpoints.ts
MY_ORGANIZATION: '/api/organizations/me',  // Change from '/my-organization'
```

**Option B: Update Backend**
```typescript
// In backend/src/routes/organization.routes.ts
router.get(
  '/my-organization',  // Change from '/me'
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  OrganizationController.getMyProfile
);
```

---

### Issue 2: Missing `/api/foster/profiles` Endpoints

**Frontend Endpoint Definitions:**
```typescript
FOSTER: {
  PROFILES: '/api/foster/profiles',
  CREATE_PROFILE: '/api/foster/profiles',
  MY_PROFILE: '/api/foster/my-profile',
  UPDATE_PROFILE: (id: string) => `/api/foster/profiles/${id}`,
  SEARCH: '/api/foster/search',
  HISTORY: (userId: string) => `/api/foster/history/${userId}`,
  STATS: (userId: string) => `/api/foster/stats/${userId}`,
}
```

**Backend Route Mounting:**
```typescript
app.use('/api/fosters', fosterRoutes);  // ← Uses '/api/fosters' not '/api/foster'
```

**Problem:** Frontend expects `/api/foster/...` but backend mounts at `/api/fosters/...`

**Impact:** All foster-related endpoints will return 404

**Fix Options:**

**Option A: Update Frontend (Recommended - Consistency with other plurals)**
```typescript
// In frontend/src/lib/api-endpoints.ts
FOSTER: {
  PROFILES: '/api/fosters/profiles',
  CREATE_PROFILE: '/api/fosters/profiles',
  MY_PROFILE: '/api/fosters/my-profile',
  UPDATE_PROFILE: (id: string) => `/api/fosters/profiles/${id}`,
  SEARCH: '/api/fosters/search',
  HISTORY: (userId: string) => `/api/fosters/history/${userId}`,
  STATS: (userId: string) => `/api/fosters/stats/${userId}`,
}
```

**Option B: Update Backend**
```typescript
// In backend/src/index.ts
app.use('/api/foster', fosterRoutes);  // Change from '/api/fosters'
```

---

### Issue 3: Missing `/api/auth/me` Endpoint

**Frontend Endpoint Definition:**
```typescript
AUTH: {
  ME: '/api/auth/me',
}
```

**Backend Implementation:**
- No `/api/auth/me` endpoint found
- Backend has `/api/auth/sessions` for session management
- NextAuth handles session via `/api/auth/session` (NextAuth built-in)

**Problem:** Frontend expects `/api/auth/me` but backend doesn't implement it

**Impact:** Any frontend code calling `API_ENDPOINTS.AUTH.ME` will get 404

**Fix Options:**

**Option A: Use NextAuth Session (Recommended)**
```typescript
// In frontend code, use NextAuth instead of custom endpoint
import { useSession } from 'next-auth/react';

const { data: session } = useSession();
// session.user contains user data
```

**Option B: Add `/api/auth/me` Endpoint to Backend**
```typescript
// In backend/src/routes/auth.routes.ts
router.get('/me', authenticate, AuthController.getCurrentUser);

// In backend/src/controllers/auth.controller.ts
static async getCurrentUser(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
      });
      return;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    // Error handling...
  }
}
```

---

## Summary of Issues

| Endpoint | Frontend Expects | Backend Implements | Status | Severity |
|----------|------------------|-------------------|--------|----------|
| Organization Profile | `/api/organizations/my-organization` | `/api/organizations/me` | ❌ Mismatch | High |
| Foster Profiles | `/api/foster/...` | `/api/fosters/...` | ❌ Mismatch | High |
| Current User | `/api/auth/me` | Not implemented | ❌ Missing | Medium |
| Public Metrics | `/api/public/metrics` | `/api/public/metrics` | ✅ Match | N/A |
| Organizations List | `/api/organizations` | `/api/organizations` | ✅ Match | N/A |

---

## Recommended Fixes (Priority Order)

### Priority 1: Fix Foster Endpoints (High Impact)
**Reason:** Affects entire foster feature  
**Effort:** 2 minutes  
**Recommendation:** Update frontend to use `/api/fosters` (plural)

```typescript
// frontend/src/lib/api-endpoints.ts
FOSTER: {
  PROFILES: '/api/fosters/profiles',
  CREATE_PROFILE: '/api/fosters/profiles',
  MY_PROFILE: '/api/fosters/my-profile',
  UPDATE_PROFILE: (id: string) => `/api/fosters/profiles/${id}`,
  SEARCH: '/api/fosters/search',
  HISTORY: (userId: string) => `/api/fosters/history/${userId}`,
  STATS: (userId: string) => `/api/fosters/stats/${userId}`,
}
```

### Priority 2: Fix Organization My Profile Endpoint (High Impact)
**Reason:** Affects organization profile feature  
**Effort:** 2 minutes  
**Recommendation:** Update frontend to use `/api/organizations/me`

```typescript
// frontend/src/lib/api-endpoints.ts
ORGANIZATIONS: {
  // ... other endpoints ...
  MY_ORGANIZATION: '/api/organizations/me',  // Changed from '/my-organization'
}
```

### Priority 3: Fix Auth Me Endpoint (Medium Impact)
**Reason:** Affects user profile feature  
**Effort:** 5 minutes  
**Recommendation:** Use NextAuth's built-in session instead of custom endpoint

```typescript
// In frontend components
import { useSession } from 'next-auth/react';

export function UserProfile() {
  const { data: session } = useSession();
  
  if (!session?.user) {
    return <div>Not authenticated</div>;
  }

  return <div>Welcome, {session.user.name}</div>;
}
```

---

## Implementation Steps

### Step 1: Update Frontend API Endpoints
```bash
# Edit frontend/src/lib/api-endpoints.ts
# Make the following changes:
# 1. Change FOSTER endpoints from '/api/foster' to '/api/fosters'
# 2. Change MY_ORGANIZATION from '/my-organization' to '/me'
# 3. Remove AUTH.ME or update to use NextAuth
```

### Step 2: Verify Backend Routes
```bash
# Verify backend routes are correctly mounted
curl http://localhost:3000/api/fosters/profiles
curl http://localhost:3000/api/organizations/me
```

### Step 3: Test Frontend
```bash
# Clear browser cache and reload
# Test foster profile page
# Test organization profile page
# Test user profile page
```

### Step 4: Monitor Logs
```bash
# Check for any remaining 404 errors
# Verify all API calls are successful
```

---

## Verification Checklist

- [ ] Update `frontend/src/lib/api-endpoints.ts` with correct endpoints
- [ ] Verify all FOSTER endpoints use `/api/fosters` (plural)
- [ ] Verify MY_ORGANIZATION uses `/api/organizations/me`
- [ ] Test foster profile page loads without 404
- [ ] Test organization profile page loads without 404
- [ ] Test user profile page loads without 404
- [ ] Clear browser cache and verify no 404 errors
- [ ] Check browser console for any remaining API errors

---

## Files to Modify

### Frontend
- `frontend/src/lib/api-endpoints.ts` - Update endpoint definitions

### Backend (Optional)
- `backend/src/routes/auth.routes.ts` - Add `/me` endpoint (if choosing Option B)
- `backend/src/controllers/auth.controller.ts` - Add `getCurrentUser` method (if choosing Option B)

---

## Estimated Time to Fix

- **Frontend Changes:** 5 minutes
- **Testing:** 10 minutes
- **Total:** ~15 minutes

---

## Prevention for Future

1. **API Documentation**
   - Document all endpoints with correct URLs
   - Keep frontend and backend endpoint lists in sync

2. **Naming Conventions**
   - Standardize on plural or singular (recommend plural)
   - Document naming conventions in ARCHITECTURE.md

3. **Testing**
   - Add integration tests for all API endpoints
   - Test frontend-backend communication in CI/CD

4. **Code Review**
   - Review API endpoint changes in both frontend and backend
   - Ensure consistency between frontend and backend

---

## Conclusion

The 404 errors are caused by **endpoint naming mismatches** between frontend and backend, not missing implementations. All endpoints are implemented in the backend but with different names than expected by the frontend.

**Recommended Action:** Update frontend API endpoint definitions to match backend implementations (5-minute fix).

