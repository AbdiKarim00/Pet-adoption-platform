# Health Records UI Components

This directory contains the UI components for managing pet health records in the PawsConnect Kenya platform.

## Components

### HealthRecordForm
A form component for creating new health records with medical document upload support.

**Props:**
- `listingId: string` - The ID of the pet listing
- `onSuccess: () => void` - Callback function called when a record is successfully created
- `onCancel: () => void` - Callback function called when the form is cancelled

**Features:**
- Record date selection (with max date validation)
- Record type selection (vaccination, treatment, checkup, surgery)
- Description text area
- Optional veterinary clinic and veterinarian name fields
- Multiple medical document upload (PDF, JPG, PNG up to 10MB)
- Form validation with error messages

### HealthRecordTimeline
Displays health records in a chronological timeline format with visual indicators.

**Props:**
- `records: HealthRecord[]` - Array of health records to display
- `onViewDetails?: (recordId: string) => void` - Optional callback for viewing record details

**Features:**
- Chronological display (most recent first)
- Color-coded record type badges with icons
- Timeline visualization with connecting lines
- Displays veterinary clinic and veterinarian information
- Shows document attachment count
- Empty state for no records

### VaccinationStatusIndicator
A badge component that displays the vaccination status of a pet.

**Props:**
- `isFullyVaccinated: boolean` - Whether the pet is fully vaccinated
- `vaccinationCount?: number` - Number of vaccination records (optional)
- `size?: 'small' | 'medium' | 'large'` - Badge size (default: 'medium')
- `showLabel?: boolean` - Whether to show the text label (default: true)

**Features:**
- Green badge for fully vaccinated pets
- Yellow badge for incomplete vaccination
- Displays vaccination count
- Responsive sizing options

### HealthSummaryCard
A card component that displays a summary of a pet's health status and recent medical history.

**Props:**
- `isFullyVaccinated: boolean` - Vaccination status
- `vaccinationCount: number` - Number of vaccination records
- `recentRecords: HealthRecord[]` - Array of recent health records
- `totalRecords: number` - Total number of health records
- `onViewAll?: () => void` - Optional callback for viewing all records

**Features:**
- Vaccination status indicator
- Recent medical history (up to 5 records)
- Total record count with "View All" link
- Warning message for pets with no vaccination records
- Empty state for pets with no health records

### HealthRecordsManager
A comprehensive component that manages the display and creation of health records.

**Props:**
- `listingId: string` - The ID of the pet listing
- `canManage?: boolean` - Whether the current user can add health records (default: false)

**Features:**
- Fetches and displays health summary
- Displays full health record timeline
- "Add Health Record" button (for authorized users)
- Modal form for creating new records
- Loading and error states
- Automatic refresh after adding records

## Usage Example

### Basic Usage (View Only)
```tsx
import { HealthRecordsManager } from '@/components/health';

export default function PetHealthPage() {
  return (
    <HealthRecordsManager 
      listingId="pet-123" 
      canManage={false} 
    />
  );
}
```

### With Management Permissions
```tsx
import { HealthRecordsManager } from '@/components/health';
import { useSession } from 'next-auth/react';

export default function PetHealthPage({ pet }) {
  const { data: session } = useSession();
  const canManage = session?.user?.id === pet.organization?.user_id;

  return (
    <HealthRecordsManager 
      listingId={pet.id} 
      canManage={canManage} 
    />
  );
}
```

### Individual Components
```tsx
import { 
  VaccinationStatusIndicator,
  HealthSummaryCard,
  HealthRecordTimeline 
} from '@/components/health';

export default function CustomHealthView({ pet, healthData }) {
  return (
    <div>
      <VaccinationStatusIndicator 
        isFullyVaccinated={healthData.isFullyVaccinated}
        vaccinationCount={healthData.vaccinationCount}
        size="large"
      />
      
      <HealthSummaryCard
        isFullyVaccinated={healthData.isFullyVaccinated}
        vaccinationCount={healthData.vaccinationCount}
        recentRecords={healthData.recentRecords}
        totalRecords={healthData.totalRecords}
      />
      
      <HealthRecordTimeline 
        records={healthData.allRecords}
      />
    </div>
  );
}
```

## API Integration

The components integrate with the following backend API endpoints:

- `POST /api/health-records` - Create a new health record
- `GET /api/health-records/listing/:listingId` - Get all health records for a listing
- `GET /api/health-records/listing/:listingId/summary` - Get health summary for a listing
- `GET /api/health-records/:id` - Get a specific health record with documents

## Styling

All components use the Modern Java Swing-inspired theme with:
- Consistent color scheme (#0066CC for primary actions)
- Form styling classes (form-group, form-label, input, form-error)
- Card components for content organization
- Responsive design with Tailwind CSS

## Requirements Validation

These components satisfy the following requirements from the design document:

- **Requirement 6.1**: Health record storage with all required fields
- **Requirement 6.2**: Chronological display of health records
- **Requirement 6.3**: Medical document upload support
- **Requirement 6.4**: Health summary display on pet listings
- **Requirement 6.5**: Vaccination status calculation and display
