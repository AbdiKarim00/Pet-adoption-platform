# Notification UI Visual Guide

## Component Hierarchy

```
Header
└── NotificationBell
    └── NotificationDropdown (when open)
        └── NotificationItem (x20 max)

/notifications Page
└── NotificationList
    └── NotificationItem (x100 max)
```

## NotificationBell Component

```
┌─────────────────────────────────────────┐
│  Header                                 │
│  ┌──────────────────────────────────┐  │
│  │  🐾 PawsConnect  [🔔 3]  Profile │  │
│  └──────────────────────────────────┘  │
└─────────────────────────────────────────┘
         Bell with badge showing "3"
```

### States

**No Unread Notifications:**
```
🔔 (gray bell icon, no badge)
```

**With Unread Notifications:**
```
🔔 ⓷ (gray bell with red badge showing count)
```

**99+ Notifications:**
```
🔔 ⊕99+ (red badge shows "99+" for counts over 99)
```

## NotificationDropdown Component

```
┌────────────────────────────────────────────┐
│ Notifications          Mark all as read    │
├────────────────────────────────────────────┤
│ 🔵 Application Approved              ●     │
│    Your application for Max has been       │
│    approved!                               │
│    2 hours ago                             │
├────────────────────────────────────────────┤
│ 💚 New Application                         │
│    New adoption application received       │
│    for Bella                               │
│    5 hours ago                             │
├────────────────────────────────────────────┤
│ 💗 Donation Received                       │
│    You received a donation of KES 5000     │
│    1 day ago                               │
├────────────────────────────────────────────┤
│           View all notifications           │
└────────────────────────────────────────────┘
```

### Features
- Header with "Mark all as read" button
- Scrollable list (max height: 384px)
- Footer with link to full history
- Loading spinner when fetching
- Empty state when no notifications

## Notification Types & Icons

### 1. Application Status (Blue)
```
┌────────────────────────────────────┐
│ 🔵 Application Approved       ●   │
│    Your application for Max has    │
│    been approved!                  │
│    2 hours ago                     │
└────────────────────────────────────┘
```

### 2. New Application (Green)
```
┌────────────────────────────────────┐
│ 💚 New Application                │
│    New adoption application        │
│    received for Bella              │
│    5 hours ago                     │
└────────────────────────────────────┘
```

### 3. Donation Received (Pink)
```
┌────────────────────────────────────┐
│ 💗 Donation Received              │
│    You received a donation of      │
│    KES 5000                        │
│    1 day ago                       │
└────────────────────────────────────┘
```

### 4. Matching Pet (Purple)
```
┌────────────────────────────────────┐
│ 👁️ New Pet Match                  │
│    A new dog matching your         │
│    preferences is available        │
│    3 hours ago                     │
└────────────────────────────────────┘
```

### 5. System (Gray)
```
┌────────────────────────────────────┐
│ ℹ️ System Notification            │
│    Platform maintenance scheduled  │
│    for tomorrow                    │
│    1 day ago                       │
└────────────────────────────────────┘
```

## Notification States

### Unread Notification
```
┌────────────────────────────────────┐
│ 🔵 Application Approved       ●   │  ← Blue dot indicator
│    Your application for Max has    │
│    been approved!                  │
│    2 hours ago                     │
└────────────────────────────────────┘
  ↑ Light blue background
```

### Read Notification
```
┌────────────────────────────────────┐
│ 🔵 Application Approved           │  ← No dot
│    Your application for Max has    │
│    been approved!                  │
│    2 hours ago                     │
└────────────────────────────────────┘
  ↑ White background
```

## Full Notifications Page

```
┌──────────────────────────────────────────────────┐
│  Notifications                                   │
│  Stay updated with your adoption applications,   │
│  donations, and platform activities              │
│                                                  │
│  ┌────────────────────────────────────────────┐ │
│  │ [All (15)]  [Unread (3)]  Mark all as read│ │
│  └────────────────────────────────────────────┘ │
│                                                  │
│  ┌────────────────────────────────────────────┐ │
│  │ 🔵 Application Approved              ●     │ │
│  │    Your application for Max has been       │ │
│  │    approved!                               │ │
│  │    2 hours ago  📧 Sent via email          │ │
│  │    [View details →] [Mark as read] [Delete]│ │
│  ├────────────────────────────────────────────┤ │
│  │ 💚 New Application                         │ │
│  │    New adoption application received       │ │
│  │    for Bella                               │ │
│  │    5 hours ago  📧 Sent via email          │ │
│  │    [View details →] [Mark as read] [Delete]│ │
│  ├────────────────────────────────────────────┤ │
│  │ 💗 Donation Received                       │ │
│  │    You received a donation of KES 5000     │ │
│  │    1 day ago                               │ │
│  │    [View details →] [Delete]               │ │
│  └────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

## Empty States

### Dropdown - No Notifications
```
┌────────────────────────────────────┐
│ Notifications                      │
├────────────────────────────────────┤
│                                    │
│         🔔                         │
│    No notifications yet            │
│                                    │
└────────────────────────────────────┘
```

### Page - No Notifications
```
┌────────────────────────────────────┐
│                                    │
│         🔔                         │
│    No notifications                │
│    You're all caught up! Check     │
│    back later for updates.         │
│                                    │
└────────────────────────────────────┘
```

## Loading States

### Dropdown Loading
```
┌────────────────────────────────────┐
│ Notifications                      │
├────────────────────────────────────┤
│                                    │
│         ⟳                          │
│    Loading notifications...        │
│                                    │
└────────────────────────────────────┘
```

### Page Loading
```
┌────────────────────────────────────┐
│                                    │
│         ⟳                          │
│    Loading...                      │
│                                    │
└────────────────────────────────────┘
```

## Interaction Flow

### 1. User clicks bell icon
```
[🔔 3] → Opens dropdown
```

### 2. User views notifications
```
Dropdown shows recent 20 notifications
Unread notifications have blue background
```

### 3. User clicks notification
```
Notification → Marks as read → Navigates to related page
```

### 4. User clicks "Mark all as read"
```
All notifications → is_read = true → Badge count = 0
```

### 5. User clicks "View all notifications"
```
Dropdown closes → Navigate to /notifications page
```

## Color Scheme

### Notification Type Colors
- **Application Status**: Blue (#0066CC)
- **New Application**: Green (#10B981)
- **Donation Received**: Pink (#EC4899)
- **Matching Pet**: Purple (#8B5CF6)
- **System**: Gray (#6B7280)

### UI Colors
- **Unread Background**: Light Blue (#EFF6FF)
- **Unread Indicator**: Primary Blue (#0066CC)
- **Badge Background**: Red (#DC2626)
- **Badge Text**: White (#FFFFFF)
- **Hover Background**: Gray (#F9FAFB)

## Responsive Behavior

### Desktop (≥768px)
- Dropdown width: 384px (24rem)
- Positioned right-aligned under bell icon
- Full notification details visible

### Mobile (<768px)
- Dropdown width: 90vw (90% of viewport)
- Centered on screen
- Scrollable content
- Touch-friendly tap targets

## Accessibility Features

1. **ARIA Labels**
   - Bell button: `aria-label="Notifications"`
   - Unread count: Announced by screen readers

2. **Keyboard Navigation**
   - Tab to bell icon
   - Enter/Space to open dropdown
   - Tab through notifications
   - Escape to close dropdown

3. **Focus Management**
   - Focus trapped in dropdown when open
   - Focus returns to bell when closed

4. **Color Contrast**
   - All text meets WCAG AA standards
   - Icons have sufficient contrast
   - Hover states clearly visible

## Animation & Transitions

1. **Dropdown**
   - Fade in: 200ms
   - Slide down: 200ms
   - Fade out: 150ms

2. **Badge**
   - Scale in when count increases
   - Pulse animation for new notifications

3. **Hover States**
   - Smooth color transitions: 200ms
   - Background color changes: 200ms

4. **Loading Spinner**
   - Continuous rotation
   - Smooth animation
