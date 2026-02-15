# Admin Dashboard Visual Guide

## Page Layout

### Main Dashboard (/admin)

```
┌─────────────────────────────────────────────────────────────┐
│ Admin Dashboard                                              │
│ Manage platform operations and monitor activity             │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│ [Overview] [Reports] [Audit Log]                            │
└─────────────────────────────────────────────────────────────┘

OVERVIEW TAB:
┌─────────────────────────────────────────────────────────────┐
│ Platform Metrics                            [Refresh]        │
├─────────────────────────────────────────────────────────────┤
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│ │ 🐾           │ │ ❤️           │ │ ⏳           │        │
│ │ Total Pets   │ │ Adoptions    │ │ Pending      │        │
│ │ Listed       │ │ Completed    │ │ Verifications│        │
│ │ 156          │ │ 42           │ │ 8            │        │
│ └──────────────┘ └──────────────┘ └──────────────┘        │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│ │ 💰           │ │ 🏠           │ │ 👥           │        │
│ │ Total        │ │ Active       │ │ Total Users  │        │
│ │ Donations    │ │ Fosters      │ │              │        │
│ │ KES 125,000  │ │ 23           │ │ 342          │        │
│ └──────────────┘ └──────────────┘ └──────────────┘        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Verification Queue                          [8 Pending]      │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Happy Paws Shelter                        [Review]      │ │
│ │ Type: shelter                                           │ │
│ │ Phone: +254 712 345 678                                 │ │
│ │ Address: 123 Nairobi Street, Nairobi                    │ │
│ │ Submitted: 2/10/2026                                    │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Rescue Kenya                              [Review]      │ │
│ │ Type: ngo                                               │ │
│ │ Phone: +254 723 456 789                                 │ │
│ │ Address: 456 Mombasa Road, Nairobi                      │ │
│ │ Submitted: 2/9/2026                                     │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

REPORTS TAB:
┌─────────────────────────────────────────────────────────────┐
│ Report Generator                                             │
├─────────────────────────────────────────────────────────────┤
│ Report Type: [Adoption Trends ▼]  Group By: [Month ▼]      │
│ Start Date:  [2026-01-01]          End Date: [2026-02-12]   │
│                                                              │
│ [Generate Report]                                            │
├─────────────────────────────────────────────────────────────┤
│ Report Results                                               │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Period │ Submitted │ Approved │ Rejected │ Completed   │ │
│ │────────┼───────────┼──────────┼──────────┼─────────────│ │
│ │ Jan    │ 45        │ 32       │ 8        │ 28          │ │
│ │ Feb    │ 38        │ 25       │ 6        │ 22          │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

AUDIT LOG TAB:
┌─────────────────────────────────────────────────────────────┐
│ Audit Log                                   [Refresh]        │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Timestamp    │ Admin ID │ Action  │ Entity │ IP Address│ │
│ │──────────────┼──────────┼─────────┼────────┼───────────│ │
│ │ 2/12 10:30am │ abc123...│ approve │ org    │ 192.168...│ │
│ │ 2/12 10:15am │ abc123...│ reject  │ org    │ 192.168...│ │
│ │ 2/12 09:45am │ def456...│ generate│ report │ 192.168...│ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│         [Previous]  Page 1 of 5  [Next]                     │
└─────────────────────────────────────────────────────────────┘
```

### Verification Review Page (/admin/verifications/[id])

```
┌─────────────────────────────────────────────────────────────┐
│ [← Back to Dashboard]                                        │
│ Verification Review                                          │
│ Review organization verification request                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Verification Review                                          │
├─────────────────────────────────────────────────────────────┤
│ Organization Information                                     │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Organization Name: Happy Paws Shelter                   │ │
│ │ Type: shelter                                           │ │
│ │ Registration Number: REG-2024-001                       │ │
│ │ Phone: +254 712 345 678                                 │ │
│ │ Physical Address: 123 Nairobi Street, Nairobi          │ │
│ │ Description: A shelter dedicated to rescuing...        │ │
│ │ Submitted Date: 2/10/2026                               │ │
│ │ Current Status: [pending]                               │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ Review Decision                                              │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ [Approve Verification]  [Reject Verification]           │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

REJECTION FLOW:
┌─────────────────────────────────────────────────────────────┐
│ Review Decision                                              │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Rejection Reason *                                      │ │
│ │ ┌─────────────────────────────────────────────────────┐ │ │
│ │ │ Provide a clear reason for rejection...            │ │ │
│ │ │                                                     │ │ │
│ │ └─────────────────────────────────────────────────────┘ │ │
│ │                                                         │ │
│ │ [Confirm Rejection]  [Cancel]                           │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Color Scheme

### Metric Cards
- **Blue** (Total Pets): `bg-blue-50 border-blue-300`
- **Green** (Adoptions): `bg-green-50 border-green-300`
- **Yellow** (Pending): `bg-yellow-50 border-yellow-300`
- **Purple** (Donations): `bg-purple-50 border-purple-300`
- **Orange** (Fosters): `bg-orange-50 border-orange-300`
- **Indigo** (Users): `bg-indigo-50 border-indigo-300`

### Status Badges
- **Pending**: `bg-yellow-100 text-yellow-800 border-yellow-300`
- **Verified**: `bg-green-100 text-green-800 border-green-300`
- **Rejected**: `bg-red-100 text-red-800 border-red-300`

### Action Buttons
- **Primary** (Approve, Generate): `bg-blue-600 text-white border-blue-700`
- **Success** (Approve): `bg-green-600 text-white border-green-700`
- **Danger** (Reject): `bg-red-600 text-white border-red-700`
- **Secondary** (Cancel, Back): `bg-gray-200 text-gray-700 border-gray-400`

### Audit Log Actions
- **Create/Approve**: `text-green-600`
- **Delete/Reject**: `text-red-600`
- **Update/Modify**: `text-blue-600`
- **Other**: `text-gray-600`

## Interactive Elements

### Hover States
- Cards: `hover:border-blue-400`
- Buttons: `hover:bg-blue-700` (primary), `hover:bg-gray-300` (secondary)
- Table rows: `hover:bg-gray-50`

### Disabled States
- Buttons: `disabled:bg-gray-400`
- Inputs: `disabled:bg-gray-100`

### Focus States
- Inputs: `focus:outline-none focus:border-blue-500`
- Textareas: `focus:outline-none focus:border-blue-500`

## Responsive Breakpoints

### Metrics Grid
- Mobile (default): 1 column
- Tablet (md): 2 columns
- Desktop (lg): 3 columns

### Report Form
- Mobile (default): 1 column
- Tablet (md): 2 columns

### Tables
- All breakpoints: Horizontal scroll on overflow

## Icons Used

- 🐾 Total Pets Listed
- ❤️ Adoptions Completed
- ⏳ Pending Verifications
- 💰 Total Donations
- 🏠 Active Fosters
- 👥 Total Users

## Typography

### Headings
- Page Title: `text-3xl font-bold text-gray-800`
- Section Title: `text-2xl font-bold text-gray-800`
- Card Title: `text-lg font-bold text-gray-800`
- Subsection: `text-sm font-medium text-gray-700`

### Body Text
- Primary: `text-gray-800`
- Secondary: `text-gray-600`
- Muted: `text-gray-500`
- Small: `text-sm`
- Extra Small: `text-xs`

### Data Display
- Metric Values: `text-3xl font-bold text-gray-800`
- Table Data: `text-sm`
- Monospace (IDs): `font-mono`

## Spacing

### Padding
- Page Container: `px-4 sm:px-6 lg:px-8 py-8`
- Card: `p-6`
- Table Cell: `px-4 py-2`
- Button: `px-4 py-2` (small), `px-6 py-3` (large)

### Gaps
- Grid: `gap-4`
- Flex: `gap-4`
- Stack: `space-y-4` or `space-y-6`

## Borders

All containers use `border-2` with appropriate color:
- Default: `border-gray-300`
- Error: `border-red-300`
- Success: `border-green-300`
- Warning: `border-yellow-300`

## Loading States

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                    Loading metrics...                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Error States

```
┌─────────────────────────────────────────────────────────────┐
│ ⚠️ Failed to load metrics                                   │
│                                                              │
│ [Retry]                                                      │
└─────────────────────────────────────────────────────────────┘
```

## Empty States

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                 No pending verifications                     │
│           All organizations have been reviewed               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```
