# Organization Profile UI

This directory contains the UI components for organization profile management in PawsConnect Kenya.

## Pages

### `/organization/create`
Organization profile creation form for shelters and rescuers.

**Features:**
- Organization information input (name, type, registration number)
- Contact information (address, phone)
- Document upload interface with progress tracking
- Multi-file upload support (PDF, JPG, PNG, DOC, DOCX)
- Form validation
- Submission for verification

**Requirements Addressed:**
- Requirement 2.1: Profile creation with required documentation

### `/organization/profile`
Organization profile view page displaying verification status and details.

**Features:**
- Verification status display with visual indicators:
  - ✅ Verified (green badge with blue paw icon)
  - ⏳ Pending Review (yellow badge)
  - ❌ Rejected (red badge with reason)
- Organization details display
- Conditional action buttons based on verification status
- Blue paw VerifiedBadge for verified organizations

**Requirements Addressed:**
- Requirement 2.2: Verification approval display
- Requirement 2.3: Verification rejection display with reason

### `/organizations`
Public listing of all verified organizations.

**Features:**
- Grid layout of organization cards
- Only displays verified organizations
- Each card shows verification badge
- Links to individual organization profiles

**Requirements Addressed:**
- Requirement 2.4: Public search of verified organizations

## Components

### `OrganizationCard`
Reusable card component for displaying organization information.

**Props:**
- `organization: OrganizationProfile` - Organization data
- `showDescription?: boolean` - Whether to show description (default: true)
- `className?: string` - Additional CSS classes

**Features:**
- Displays organization name with VerifiedBadge for verified orgs
- Shows organization type, address, and phone
- Optional description with line clamping
- Clickable organization name linking to profile

### `OrganizationName`
Inline component for displaying organization name with verified badge.

**Props:**
- `organizationId: string` - Organization ID for linking
- `organizationName: string` - Organization name to display
- `isVerified: boolean` - Whether organization is verified
- `size?: 'sm' | 'md' | 'lg'` - Text size (default: 'md')
- `showLink?: boolean` - Whether to make name clickable (default: true)
- `className?: string` - Additional CSS classes

**Usage Example:**
```tsx
<OrganizationName
  organizationId={listing.organization_id}
  organizationName={listing.organization?.organization_name || 'Unknown'}
  isVerified={listing.organization?.verification_status === 'verified'}
  size="sm"
/>
```

### `VerifiedBadge`
Blue paw SVG icon indicating verified status.

**Props:**
- `size?: 'sm' | 'md' | 'lg'` - Icon size (default: 'md')
- `className?: string` - Additional CSS classes

**Design:**
- Color: #0066CC (blue)
- SVG paw icon with main pad and four toes
- Accessible with title and aria-label

## Verification Status Flow

1. **Profile Creation** → Status: `pending`
   - User submits organization profile with documents
   - Profile awaits administrator review

2. **Administrator Review** → Status: `verified` or `rejected`
   - Admin approves: Status becomes `verified`, timestamp recorded
   - Admin rejects: Status becomes `rejected`, reason stored

3. **Verified Organization**
   - Blue paw badge displayed next to organization name
   - Can create pet listings
   - Appears in public organization search
   - Can receive adoption applications

## Document Upload

**Supported Formats:**
- PDF (.pdf)
- Images (.jpg, .jpeg, .png)
- Documents (.doc, .docx)

**Features:**
- Multi-file selection
- File size display
- Upload progress tracking
- Remove file before submission
- File type and size validation

**Max File Size:** 10MB per file

## Styling

All components follow the Modern Java Swing UX/UI theme with:
- Clean, professional interface
- Consistent color scheme (primary: #0066CC)
- Accessible form controls
- Responsive design
- Clear visual hierarchy

## API Integration

The organization profile UI integrates with the following backend endpoints:

- `POST /api/organizations` - Create organization profile
- `POST /api/organizations/upload-document` - Upload verification document
- `GET /api/organizations/my-profile` - Get current user's organization profile
- `GET /api/organizations/verified` - Get all verified organizations
- `GET /api/organizations/:id` - Get specific organization profile

## Future Enhancements

- Organization profile editing
- Document management (add/remove documents)
- Verification history tracking
- Organization statistics dashboard
- Subscription tier management
