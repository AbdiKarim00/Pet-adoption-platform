# Featured Listings UI Implementation

## Overview

This document describes the implementation of the Featured Listings UI for PawsConnect Kenya, allowing premium shelters to promote specific pet listings for increased visibility.

## Components

### 1. FeaturedListingManager

**Location:** `frontend/src/components/pets/FeaturedListingManager.tsx`

**Purpose:** Provides controls for shelter staff to feature/unfeature pet listings based on their subscription tier.

**Features:**
- Displays subscription tier and featured listing limits
- Shows current featured status and expiration date
- Allows selection of feature duration (7, 14, 30, 60, or 90 days)
- Handles subscription limit enforcement
- Provides clear error messages when limits are exceeded
- Shows remaining days for featured listings

**Props:**
```typescript
interface FeaturedListingManagerProps {
  listing: PetListing;
  subscriptionTier: SubscriptionTier;
  onUpdate: (updatedListing: PetListing) => void;
}
```

**Subscription Tier Limits:**
- Free: 0 featured listings
- Basic: 2 featured listings
- Premium: 10 featured listings

**Usage:**
```tsx
<FeaturedListingManager
  listing={petListing}
  subscriptionTier={organization.subscription_tier}
  onUpdate={handleListingUpdate}
/>
```

### 2. Enhanced PetCard

**Location:** `frontend/src/components/pets/PetCard.tsx`

**Enhancements:**
- Featured badge with gradient background and star icon
- Blue ring border for featured listings
- Improved visual hierarchy

**Featured Badge Design:**
- Gradient background: `#0066CC` to `#0052A3`
- Star icon from Heroicons
- Positioned at the top of the card
- Text: "Featured Listing"

### 3. Pet Detail Page

**Location:** `frontend/src/app/pets/[id]/page.tsx`

**Enhancements:**
- Featured badge displayed prominently on photo gallery
- Consistent styling with PetCard component

### 4. Manage Pet Listing Page

**Location:** `frontend/src/app/pets/[id]/manage/page.tsx`

**Enhancements:**
- Integrated FeaturedListingManager component
- Fetches organization profile to determine subscription tier
- Displays featured listing controls alongside status management

## User Flows

### Feature a Listing

1. Shelter staff navigates to "Manage Status" for a pet listing
2. FeaturedListingManager component displays based on subscription tier
3. If eligible, user clicks "Feature This Listing"
4. Modal appears to select duration (7-90 days)
5. User confirms and listing is featured
6. Featured badge appears on listing cards and detail page
7. Listing appears at top of search results

### Unfeature a Listing

1. Shelter staff navigates to "Manage Status" for a featured listing
2. FeaturedListingManager shows current featured status and expiration
3. User clicks "Remove Featured Status"
4. Featured status is removed immediately
5. Listing returns to normal visibility in search results

### Subscription Limit Enforcement

1. When user attempts to feature a listing beyond their tier limit
2. API returns error with subscription limit details
3. FeaturedListingManager displays error message explaining the limit
4. User can unfeature other listings to make room

## Visual Design

### Featured Badge Styling

**Card Badge:**
```css
background: linear-gradient(to right, #0066CC, #0052A3);
color: white;
font-weight: 600;
padding: 0.375rem 0.75rem;
border-radius: 0.5rem 0.5rem 0 0;
display: flex;
align-items: center;
gap: 0.375rem;
```

**Card Border:**
```css
ring-2 ring-[#0066CC]
```

### Color Palette

- Primary Blue: `#0066CC`
- Dark Blue: `#0052A3`
- White: `#FFFFFF`

## API Integration

### Feature Listing

**Endpoint:** `POST /api/listings/:id/feature`

**Request Body:**
```json
{
  "duration_days": 30
}
```

**Response:**
```json
{
  "message": "Listing featured successfully",
  "listing": { /* updated PetListing */ }
}
```

**Error Response (Limit Exceeded):**
```json
{
  "error": {
    "code": "SUBSCRIPTION_LIMIT_EXCEEDED",
    "message": "Featured listing limit exceeded",
    "details": {
      "current_tier": "basic",
      "limit": 2,
      "current_count": 2,
      "reason": "Your basic subscription allows 2 featured listings"
    }
  }
}
```

### Unfeature Listing

**Endpoint:** `DELETE /api/listings/:id/feature`

**Response:**
```json
{
  "message": "Listing unfeatured successfully",
  "listing": { /* updated PetListing */ }
}
```

## Search Results Behavior

Featured listings are displayed at the top of search results through client-side sorting in `frontend/src/app/pets/page.tsx`:

```typescript
const sortedPets = [...pets].sort((a, b) => {
  // Featured listings always come first
  if (a.is_featured && !b.is_featured) return -1;
  if (!a.is_featured && b.is_featured) return 1;

  // Then sort by selected criteria (recent/name)
  // ...
});
```

## Accessibility

- Clear visual indicators for featured status
- Descriptive text for screen readers
- Keyboard navigation support in modal
- Error messages are announced to screen readers
- High contrast colors for visibility

## Requirements Validation

This implementation satisfies the following requirements:

**Requirement 9.1:** Featured listings are displayed prominently in search results with visual indicators
- ✅ Featured badge with gradient background and star icon
- ✅ Blue ring border on cards
- ✅ Listings appear at top of search results

**Requirement 9.4:** Featured listings appear at the top of search results with visual indicator
- ✅ Client-side sorting prioritizes featured listings
- ✅ Visual badge distinguishes featured from standard listings
- ✅ Consistent styling across all views

## Testing Considerations

### Manual Testing Checklist

- [ ] Free tier users see "upgrade" message
- [ ] Basic tier users can feature up to 2 listings
- [ ] Premium tier users can feature up to 10 listings
- [ ] Featured badge appears on cards and detail pages
- [ ] Featured listings appear at top of search results
- [ ] Duration selection modal works correctly
- [ ] Unfeature functionality works
- [ ] Error messages display when limits exceeded
- [ ] Expiration date displays correctly
- [ ] Remaining days calculation is accurate

### Edge Cases

- Attempting to feature when at subscription limit
- Featuring a listing that's already featured
- Unfeaturing a listing that's not featured
- Expired featured listings (handled by backend cron job)
- Organization without subscription tier data

## Future Enhancements

1. **Analytics Dashboard:** Track featured listing performance (views, applications)
2. **Auto-renewal:** Option to automatically renew featured status
3. **Featured Listing History:** View past featured listings and their performance
4. **Bulk Management:** Feature/unfeature multiple listings at once
5. **Featured Listing Preview:** Preview how listing will appear when featured
6. **Notification:** Alert when featured listing is about to expire

## Related Files

- `frontend/src/components/pets/FeaturedListingManager.tsx` - Main component
- `frontend/src/components/pets/PetCard.tsx` - Card with featured badge
- `frontend/src/app/pets/page.tsx` - Search results with featured sorting
- `frontend/src/app/pets/[id]/page.tsx` - Detail page with featured badge
- `frontend/src/app/pets/[id]/manage/page.tsx` - Management interface
- `frontend/src/types/index.ts` - TypeScript type definitions
- `backend/src/controllers/petListing.controller.ts` - Backend API endpoints
