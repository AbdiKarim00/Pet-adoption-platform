# Admin Dashboard Components

This directory contains the admin dashboard UI components for PawsConnect Kenya.

## Components

### MetricsDashboard
Displays key platform statistics in a grid layout:
- Total Pets Listed
- Adoptions Completed
- Pending Verifications
- Total Donations (in KES)
- Active Fosters
- Total Users

**API Endpoint:** `GET /api/admin/metrics`

**Features:**
- Auto-refresh on mount
- Manual refresh button
- Color-coded metric cards with icons
- Error handling with retry functionality

### VerificationQueue
Shows all pending organization verification requests:
- Organization name, type, phone, and address
- Submission date
- Review button linking to detailed review page

**API Endpoint:** `GET /api/admin/verifications/pending`

**Features:**
- Lists all pending verifications
- Quick access to review interface
- Badge showing pending count
- Empty state when no pending verifications

### VerificationReview
Detailed verification review interface for administrators:
- Complete organization information display
- Approve/Reject actions
- Rejection reason input
- Status display for already-reviewed organizations

**API Endpoints:**
- `GET /api/admin/verifications/:id` - Get organization details
- `POST /api/organizations/:id/verify` - Approve/reject verification

**Features:**
- Two-step rejection process (requires reason)
- Confirmation before actions
- Navigation back to dashboard after action
- Displays current verification status

### ReportGenerator
Generate and view platform reports:
- **Adoption Trends:** Applications, approvals, rejections, completions
- **Donation Patterns:** Total donations, amounts, averages, anonymous donations
- **Platform Usage:** User statistics, listings, applications

**API Endpoint:** `POST /api/admin/reports`

**Request Parameters:**
- `report_type`: 'adoption_trends' | 'donation_patterns' | 'platform_usage'
- `start_date`: ISO date string
- `end_date`: ISO date string
- `group_by`: 'day' | 'week' | 'month' | 'year' (not used for platform_usage)

**Features:**
- Date range selection
- Grouping options (day/week/month/year)
- Tabular display for trends and patterns
- Card-based display for platform usage
- Form validation

### AuditLogViewer
View all administrative actions logged in the system:
- Timestamp
- Admin ID
- Action performed
- Entity type and ID
- IP address

**API Endpoint:** `GET /api/admin/audit-logs?page={page}&limit={limit}`

**Features:**
- Paginated display (20 logs per page)
- Color-coded actions (green for create/approve, red for delete/reject, blue for update)
- Refresh functionality
- Responsive table layout

## Pages

### /admin
Main admin dashboard with three tabs:
- **Overview:** Metrics dashboard and verification queue
- **Reports:** Report generator interface
- **Audit Log:** Audit log viewer

**Access Control:**
- Requires authentication
- Requires admin role
- Redirects non-admin users to home page

### /admin/verifications/[id]
Detailed verification review page for a specific organization.

**Access Control:**
- Requires authentication
- Requires admin role
- Back button to return to dashboard

## Styling

All components follow the Modern Java Swing UI theme:
- 2px borders on containers and tables
- Gray color scheme with accent colors
- Hover states on interactive elements
- Clear visual hierarchy
- Consistent spacing and padding

## Authentication

All admin components and pages check for:
1. User authentication status
2. Admin role requirement

Non-authenticated users are redirected to `/auth/login`.
Non-admin users are redirected to `/`.

## Error Handling

All components include:
- Loading states
- Error messages with retry functionality
- Form validation
- API error display

## Usage Example

```tsx
import { MetricsDashboard, VerificationQueue } from '@/components/admin';

export default function AdminPage() {
  return (
    <div>
      <MetricsDashboard />
      <VerificationQueue />
    </div>
  );
}
```

## Requirements Validation

This implementation satisfies the following requirements:

- **11.1:** Dashboard displays key metrics (total pets, adoptions, pending verifications, donations)
- **11.2:** Pending verification queue interface
- **11.3:** Verification review interface with all documentation
- **11.4:** Report generation controls with date ranges and report types
- **11.5:** Audit log viewer displaying all admin actions

## Future Enhancements

Potential improvements:
- Export reports to CSV/PDF
- Advanced filtering for audit logs
- Real-time metrics updates via WebSocket
- Bulk verification actions
- Dashboard customization options
- Charts and graphs for reports
