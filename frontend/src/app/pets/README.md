# Pet Listing Management UI

This directory contains the pet listing management interface for PawsConnect Kenya.

## Features

### 1. Pet Listing Creation (`/pets/create`)
- Comprehensive form for creating new pet listings
- Required fields: name, species, description, location, and at least one photo
- Optional fields: breed, age, size, gender
- Multi-photo upload with preview
- Form validation with error messages
- Modern Java Swing-inspired UI theme

### 2. Pet Listing Editing (`/pets/[id]/edit`)
- Edit existing pet listing information
- Preserves existing photos while allowing new uploads
- Same validation as creation form
- Loads current listing data for editing

### 3. Multi-Photo Upload Interface
- Drag-and-drop support (UI ready, functionality can be enhanced)
- Multiple file selection
- Image preview before upload
- File type validation (JPG, PNG, WebP)
- File size validation (max 5MB per photo)
- Maximum 10 photos per listing
- Remove photos before upload
- Visual feedback for existing vs. new photos

### 4. Status Management (`/pets/[id]/manage`)
- View current listing status
- Change status with confirmation modal
- Available statuses:
  - **Available**: Pet is available for adoption (visible in search)
  - **Pending**: Application is being processed
  - **Adopted**: Pet has been adopted (removed from search)
  - **Fostered**: Pet is in foster care
- Visual status indicators with color coding
- Confirmation dialog before status changes
- Warning for adopted status (removes from search)

## Components

### PetListingForm
Reusable form component for creating and editing pet listings.

**Props:**
- `initialData?: PetListing` - Pre-populate form for editing
- `onSubmit: (data, photos) => void` - Handle form submission
- `isSubmitting: boolean` - Show loading state
- `submitLabel: string` - Button text

### PhotoUpload
Multi-photo upload component with preview and validation.

**Props:**
- `existingPhotos?: string[]` - URLs of existing photos
- `onPhotosChange: (photos: File[]) => void` - Callback with selected files
- `maxPhotos?: number` - Maximum number of photos (default: 10)

### StatusManager
Component for managing pet listing status with confirmation.

**Props:**
- `currentStatus: ListingStatus` - Current listing status
- `petName: string` - Pet name for confirmation dialog
- `onStatusChange: (newStatus) => Promise<void>` - Handle status change

## Routes

- `/pets/create` - Create new pet listing
- `/pets/[id]/edit` - Edit existing pet listing
- `/pets/[id]/manage` - Manage listing status and view details
- `/pets/[id]` - Public view of pet listing (to be implemented in task 19.5)

## API Integration

The components integrate with the following backend endpoints:

- `POST /api/pet-listings` - Create new listing
- `PUT /api/pet-listings/:id` - Update listing
- `PATCH /api/pet-listings/:id/status` - Update listing status
- `GET /api/pet-listings/:id` - Get listing details
- `POST /api/upload` - Upload photos

## Validation Rules

### Required Fields
- Pet name
- Description
- Location
- At least one photo (for new listings)

### Photo Requirements
- Minimum: 1 photo
- Maximum: 10 photos
- Supported formats: JPG, PNG, WebP
- Maximum size: 5MB per photo

### Age Fields
- Age years: 0-30
- Age months: 0-11

## User Permissions

Only authenticated users with appropriate roles can:
- Create pet listings (shelter_staff, rescuer)
- Edit pet listings (owner organization only)
- Manage listing status (owner organization only)

## Styling

All components follow the Modern Java Swing UX/UI theme:
- Clean, professional desktop application aesthetics
- Consistent button styles (btn-primary, btn-secondary)
- Form inputs with focus states
- Card-based layouts
- Color scheme: Primary blue (#0066CC)
- Proper spacing and typography

## Future Enhancements

- Drag-and-drop photo reordering
- Bulk photo upload
- Photo cropping/editing
- Auto-save drafts
- Listing preview before publishing
- Photo optimization/compression
- Featured listing controls (premium feature)
