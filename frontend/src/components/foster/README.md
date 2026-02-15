# Foster Network Components

This directory contains UI components for the foster network functionality of PawsConnect Kenya.

## Components

### FosterRegistrationForm
Form component for users to register as foster caregivers.

**Props:**
- `onSuccess: (profile: FosterProfile) => void` - Callback when registration succeeds
- `onCancel?: () => void` - Optional callback for cancel action

**Features:**
- Contact information collection (phone, address)
- Housing information (type, yard, other pets)
- Foster preferences (availability, species, size)
- Experience description
- Form validation with error messages
- Modern Java Swing UI theme styling

**Usage:**
```tsx
import { FosterRegistrationForm } from '@/components/foster';

<FosterRegistrationForm
  onSuccess={(profile) => console.log('Registered:', profile)}
  onCancel={() => console.log('Cancelled')}
/>
```

### FosterSearchInterface
Search interface for shelters to find available foster caregivers.

**Props:**
- `onSelectFoster?: (foster: FosterProfile) => void` - Optional callback when a foster is selected

**Features:**
- Filter by location, availability, species preference, size preference
- Display search results with foster details
- Availability status badges
- Select button for each foster (when callback provided)
- Empty state for no results

**Usage:**
```tsx
import { FosterSearchInterface } from '@/components/foster';

<FosterSearchInterface
  onSelectFoster={(foster) => console.log('Selected:', foster)}
/>
```

### PlacementManagementInterface
Interface for creating and managing foster placements.

**Props:**
- `placement?: Placement` - Existing placement to edit (optional)
- `foster?: FosterProfile` - Pre-selected foster (optional)
- `listing?: PetListing` - Pre-selected pet listing (optional)
- `onSuccess?: (placement: Placement) => void` - Callback when placement is saved
- `onCancel?: () => void` - Optional callback for cancel action

**Features:**
- Create new placements
- Edit existing placements
- Complete active placements
- Date validation (end date after start date)
- Placement status display
- Notes field for additional information

**Usage:**
```tsx
import { PlacementManagementInterface } from '@/components/foster';

// Create new placement
<PlacementManagementInterface
  foster={selectedFoster}
  listing={selectedListing}
  onSuccess={(placement) => console.log('Created:', placement)}
/>

// Edit existing placement
<PlacementManagementInterface
  placement={existingPlacement}
  onSuccess={(placement) => console.log('Updated:', placement)}
/>
```

### FosterHistoryDisplay
Display component showing a foster's placement history and statistics.

**Props:**
- `fosterId: string` - ID of the foster profile to display history for

**Features:**
- Foster statistics (total placements, active, completed, total days)
- Chronological placement history
- Status badges for each placement
- Duration calculation
- Pet information display
- Loading and error states

**Usage:**
```tsx
import { FosterHistoryDisplay } from '@/components/foster';

<FosterHistoryDisplay fosterId="foster-id-123" />
```

## API Endpoints

These components interact with the following backend API endpoints:

- `POST /api/foster/profiles` - Create foster profile
- `GET /api/foster/search` - Search for fosters with filters
- `POST /api/foster/placements` - Create new placement
- `PUT /api/foster/placements/:id` - Update placement
- `PATCH /api/foster/placements/:id/complete` - Complete placement
- `GET /api/foster/profiles/:id/placements` - Get foster placement history
- `GET /api/foster/profiles/:id/stats` - Get foster statistics

## Styling

All components use the Modern Java Swing UI theme with:
- Panel-based layouts with headers and bodies
- Consistent form styling with labels and error messages
- Status badges for availability and placement status
- Responsive grid layouts
- Primary blue color (#0066CC) for actions and highlights

## Requirements Coverage

These components implement the following requirements:
- **8.1**: Foster registration with required information
- **8.2**: Foster search and filtering by criteria
- **8.3**: Placement recording with dates and associations
- **8.4**: Placement completion workflow
- **8.5**: Foster history tracking with metrics
