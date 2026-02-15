# Featured Listings - Visual Design Guide

## Component Previews

### 1. Featured Badge on Pet Card

```
┌─────────────────────────────────────┐
│ ⭐ Featured Listing                 │ ← Gradient blue badge
├─────────────────────────────────────┤
│                                     │
│         [Pet Photo]                 │
│                                     │
├─────────────────────────────────────┤
│ Max                    [Available]  │
│                                     │
│ 🏷️  Dog • Labrador                 │
│ 🕐 2 years                          │
│ 📏 Large                            │
│ 📍 Nairobi                          │
│                                     │
│ Friendly and energetic dog...       │
│                                     │
│ [View Details]                      │
└─────────────────────────────────────┘
  ↑ Blue ring border (2px)
```

### 2. Featured Badge on Detail Page

```
┌─────────────────────────────────────────────────┐
│ ⭐ Featured Listing                             │
├─────────────────────────────────────────────────┤
│                                                 │
│                                                 │
│              [Large Pet Photo]                  │
│                                                 │
│                                                 │
├─────────────────────────────────────────────────┤
│ [Thumb1] [Thumb2] [Thumb3] [Thumb4]            │
└─────────────────────────────────────────────────┘
```

### 3. FeaturedListingManager - Free Tier

```
┌─────────────────────────────────────────────────┐
│ Featured Listing                                │
├─────────────────────────────────────────────────┤
│                                                 │
│ ℹ️  Featured Listings Not Available             │
│                                                 │
│    Upgrade to Basic or Premium subscription    │
│    to feature your pet listings and increase   │
│    visibility.                                  │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 4. FeaturedListingManager - Premium Tier (Not Featured)

```
┌─────────────────────────────────────────────────┐
│ Featured Listing                                │
│ Boost visibility by featuring this listing      │
│ at the top of search results                    │
├─────────────────────────────────────────────────┤
│                                                 │
│ Your subscription tier: Premium                 │
│ (Up to 10 featured listings)                    │
│                                                 │
│ ─────────────────────────────────────────────  │
│                                                 │
│ [Feature This Listing]                          │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 5. FeaturedListingManager - Featured Listing

```
┌─────────────────────────────────────────────────┐
│ Featured Listing                    ⭐ Featured │
│ Boost visibility by featuring this listing      │
│ at the top of search results                    │
├─────────────────────────────────────────────────┤
│                                                 │
│ Your subscription tier: Premium                 │
│ (Up to 10 featured listings)                    │
│                                                 │
│ Featured until Dec 15, 2024                     │
│ (23 days remaining)                             │
│                                                 │
│ ─────────────────────────────────────────────  │
│                                                 │
│ [Remove Featured Status]                        │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 6. Duration Selection Modal

```
        ┌───────────────────────────────────┐
        │ Feature Listing Duration          │
        ├───────────────────────────────────┤
        │                                   │
        │ How long would you like to        │
        │ feature this listing?             │
        │                                   │
        │ ┌─────────────────────────────┐  │
        │ │ 7 days                    ▼ │  │
        │ └─────────────────────────────┘  │
        │                                   │
        │ Featured listings appear at the   │
        │ top of search results with a      │
        │ special badge.                    │
        │                                   │
        │         [Cancel] [Feature Listing]│
        └───────────────────────────────────┘
```

### 7. Error State - Limit Exceeded

```
┌─────────────────────────────────────────────────┐
│ Featured Listing                    ⭐ Featured │
├─────────────────────────────────────────────────┤
│                                                 │
│ ⚠️  Your basic subscription allows 2 featured   │
│    listings                                     │
│                                                 │
│ Your subscription tier: Basic                   │
│ (Up to 2 featured listings)                     │
│                                                 │
│ ─────────────────────────────────────────────  │
│                                                 │
│ [Feature This Listing]                          │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 8. Search Results with Featured Listings

```
┌─────────────────────────────────────────────────┐
│ Find Your Perfect Pet    [Create New Listing]   │
├─────────────────────────────────────────────────┤
│                                                 │
│ [Search bar...]                                 │
│                                                 │
├──────────┬──────────────────────────────────────┤
│ Filters  │ 12 pets found    Sort by: Recent ▼  │
│          │                                      │
│ Species  │ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│ ☑ Dog    │ │⭐Featured│ │⭐Featured│ │         ││
│ ☐ Cat    │ │  [Max]  │ │ [Bella] │ │ [Rocky] ││
│          │ │  Ring   │ │  Ring   │ │         ││
│ Size     │ └─────────┘ └─────────┘ └─────────┘│
│ ☐ Small  │                                      │
│ ☑ Medium │ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│ ☐ Large  │ │ [Luna]  │ │ [Duke]  │ │ [Milo]  ││
│          │ │         │ │         │ │         ││
└──────────┴─└─────────┘─└─────────┘─└─────────┘┘
            ↑ Featured listings appear first
```

## Color Specifications

### Featured Badge Gradient
```css
background: linear-gradient(to right, #0066CC, #0052A3);
```

### Color Values
- Primary Blue: `#0066CC` (RGB: 0, 102, 204)
- Dark Blue: `#0052A3` (RGB: 0, 82, 163)
- White: `#FFFFFF` (RGB: 255, 255, 255)

### Ring Border
```css
ring-2 ring-[#0066CC]
```

## Typography

### Featured Badge Text
- Font Weight: 600 (Semibold)
- Font Size: 0.75rem (12px) on cards
- Font Size: 0.875rem (14px) on detail page
- Color: White (#FFFFFF)
- Letter Spacing: Normal

### Manager Component Headers
- Font Weight: 500 (Medium)
- Font Size: 1rem (16px)
- Color: Gray 900 (#111827)

## Spacing

### Badge Padding
- Horizontal: 0.75rem (12px) on cards
- Horizontal: 1rem (16px) on detail page
- Vertical: 0.375rem (6px) on cards
- Vertical: 0.5rem (8px) on detail page

### Card Ring Border
- Width: 2px
- Color: #0066CC
- Offset: 0

### Icon Spacing
- Gap between icon and text: 0.375rem (6px) on cards
- Gap between icon and text: 0.5rem (8px) on detail page

## Icons

### Star Icon (Featured Badge)
- Source: Heroicons (solid)
- Size: 1rem (16px) on cards
- Size: 1.25rem (20px) on detail page
- Color: White (#FFFFFF)

### Info Icon (Manager Component)
- Source: Heroicons (outline)
- Size: 1.25rem (20px)
- Color: Gray 400 (#9CA3AF)

## Responsive Behavior

### Mobile (< 768px)
- Featured badge: Full width
- Manager component: Full width
- Card grid: 1 column

### Tablet (768px - 1024px)
- Featured badge: Full width
- Manager component: Full width
- Card grid: 2 columns

### Desktop (> 1024px)
- Featured badge: Full width
- Manager component: Sidebar (1/3 width)
- Card grid: 3 columns

## Animation

### Hover Effects
```css
/* Card hover */
.card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s ease-in-out;
}

/* Button hover */
.btn:hover {
  opacity: 0.9;
  transition: opacity 0.2s ease-in-out;
}
```

### Loading State
```css
/* Spinner animation */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

## Accessibility

### ARIA Labels
```html
<!-- Featured badge -->
<div aria-label="Featured listing">
  ⭐ Featured Listing
</div>

<!-- Feature button -->
<button aria-label="Feature this pet listing">
  Feature This Listing
</button>

<!-- Unfeature button -->
<button aria-label="Remove featured status from this listing">
  Remove Featured Status
</button>
```

### Keyboard Navigation
- Tab: Navigate between interactive elements
- Enter/Space: Activate buttons
- Escape: Close modal

### Screen Reader Announcements
- Featured status changes announced
- Error messages announced
- Loading states announced

## Browser Support

### Gradient Backgrounds
- Chrome: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Edge: ✅ Full support

### Ring Borders (Tailwind)
- Chrome: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Edge: ✅ Full support

### SVG Icons
- Chrome: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Edge: ✅ Full support

## Print Styles

Featured badges should be visible in print:
```css
@media print {
  .featured-badge {
    background: #0066CC !important;
    color: white !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
```
