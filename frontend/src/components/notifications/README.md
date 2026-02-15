# Notification UI Components

This directory contains the notification UI components for PawsConnect Kenya, implementing Requirements 10.1, 10.2, 10.3, 10.4, and 10.5.

## Components

### NotificationBell
The main notification bell icon component that appears in the header.

**Features:**
- Displays a bell icon with unread count badge
- Polls for new notifications every 30 seconds
- Opens dropdown on click
- Shows red badge with unread count (displays "99+" for counts over 99)
- Automatically closes when clicking outside

**Usage:**
```tsx
import { NotificationBell } from '@/components/notifications';

<NotificationBell />
```

### NotificationDropdown
The dropdown panel that appears when clicking the notification bell.

**Features:**
- Displays up to 20 most recent notifications
- Shows loading state while fetching
- "Mark all as read" button when unread notifications exist
- Link to full notification history page
- Empty state when no notifications

**Props:**
- `notifications`: Array of Notification objects
- `loading`: Boolean indicating loading state
- `onMarkAsRead`: Function to mark a notification as read
- `onMarkAllAsRead`: Function to mark all notifications as read
- `onClose`: Function to close the dropdown

### NotificationItem
Individual notification item component used in the dropdown.

**Features:**
- Displays notification icon based on type
- Shows title, message, and timestamp
- Blue background for unread notifications
- Unread indicator dot
- Clickable to navigate to related entity
- Automatically marks as read when clicked

**Props:**
- `notification`: Notification object
- `onMarkAsRead`: Function to mark as read
- `onClose`: Function to close dropdown

### NotificationList
Full notification list component used on the notifications page.

**Features:**
- Displays all notifications with full details
- Shows notification type icon with colored background
- Displays timestamp and email delivery status
- Action buttons: "View details", "Mark as read", "Delete"
- Empty state with helpful message
- Loading state

**Props:**
- `notifications`: Array of Notification objects
- `loading`: Boolean indicating loading state
- `onMarkAsRead`: Function to mark a notification as read
- `onDelete`: Function to delete a notification

## Notification Types

The system supports the following notification types:

1. **application_status** - Application status changes (approved/rejected)
   - Icon: Info circle (blue)
   - Links to: `/applications/{id}`

2. **new_application** - New application submitted
   - Icon: Clipboard (green)
   - Links to: `/applications/{id}`

3. **donation_received** - Donation received by shelter
   - Icon: Heart (pink)
   - Links to: `/donations`

4. **matching_pet** - New pet matching saved preferences
   - Icon: Eye (purple)
   - Links to: `/pets/{id}`

5. **system** - System notifications
   - Icon: Info circle (gray)
   - No link

## API Integration

The components integrate with the following backend endpoints:

- `GET /api/notifications/unread-count` - Get unread notification count
- `GET /api/notifications?limit=20` - Get recent notifications
- `GET /api/notifications?unread_only=true` - Get only unread notifications
- `PUT /api/notifications/{id}/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `DELETE /api/notifications/{id}` - Delete a notification

## Pages

### /notifications
Full notification history page with filtering and management.

**Features:**
- Filter tabs: "All" and "Unread"
- Mark all as read button
- Full notification list with actions
- Responsive layout
- Authentication required

## Styling

All components follow the Modern Java Swing UI theme:
- Primary blue color: #0066CC
- Clean borders and shadows
- Hover states for interactive elements
- Consistent spacing and typography
- Accessible focus states

## Accessibility

- Proper ARIA labels on interactive elements
- Keyboard navigation support
- Focus management for dropdown
- Semantic HTML structure
- Color contrast compliance

## Real-time Updates

The NotificationBell component polls for new notifications every 30 seconds when a user is logged in. This ensures users stay updated without requiring a WebSocket connection.

For production, consider implementing:
- WebSocket connection for real-time push notifications
- Service Worker for background notifications
- Browser notification API integration

## Testing

To test the notification UI:

1. Log in as a user
2. Trigger notifications through various actions:
   - Submit an adoption application
   - Approve/reject an application (as shelter staff)
   - Make a donation
   - Create a pet listing matching saved preferences
3. Verify the bell icon shows unread count
4. Click the bell to view notifications
5. Test mark as read functionality
6. Visit /notifications page for full history

## Future Enhancements

- Push notifications via Service Worker
- Notification preferences/settings
- Notification grouping by type
- Search and filter in notification history
- Notification sound/visual alerts
- Desktop notifications
