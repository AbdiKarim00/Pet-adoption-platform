# Donation Components

This directory contains the donation UI components for the PawsConnect Kenya platform.

## Components

### DonationForm

A comprehensive form component for submitting donations to organizations or specific pet listings.

**Features:**
- Amount input with validation (minimum $1)
- Real-time fee calculation and breakdown display
- Anonymous donation option
- Payment method selection (Stripe or M-Pesa)
- Form validation with error messages
- Loading states during submission

**Props:**
- `recipientId` (string): ID of the organization receiving the donation
- `recipientName` (string): Display name of the recipient organization
- `listingId` (string, optional): ID of the pet listing if donating to a specific pet
- `listingName` (string, optional): Name of the pet if donating to a specific pet
- `onSuccess` (function): Callback function called with donation ID on successful submission
- `onCancel` (function, optional): Callback function for cancel action

**Usage:**
```tsx
<DonationForm
  recipientId="org-123"
  recipientName="Happy Paws Shelter"
  listingId="pet-456"
  listingName="Max"
  onSuccess={(donationId) => console.log('Donation created:', donationId)}
  onCancel={() => console.log('Cancelled')}
/>
```

### DonationConfirmation

A confirmation display component showing donation details and receipt information.

**Features:**
- Transaction ID display
- Status badge (completed, pending, failed, refunded)
- Complete donation details (recipient, amount, fees, net amount)
- Anonymous donation indicator
- Payment method display
- Email confirmation notice

**Props:**
- `donation` (Donation): The donation object with all details
- `recipientName` (string): Display name of the recipient organization
- `listingName` (string, optional): Name of the pet if donation was for a specific pet
- `onClose` (function): Callback function for closing the confirmation

**Usage:**
```tsx
<DonationConfirmation
  donation={donationObject}
  recipientName="Happy Paws Shelter"
  listingName="Max"
  onClose={() => console.log('Closed')}
/>
```

### DonationModal

A modal wrapper component that manages the donation flow from form submission to confirmation.

**Features:**
- Modal overlay with backdrop
- Two-step flow: form → confirmation
- Automatic donation details fetching after submission
- Loading state during processing
- Close button and backdrop click to close

**Props:**
- `isOpen` (boolean): Controls modal visibility
- `onClose` (function): Callback function for closing the modal
- `recipientId` (string): ID of the organization receiving the donation
- `recipientName` (string): Display name of the recipient organization
- `listingId` (string, optional): ID of the pet listing if donating to a specific pet
- `listingName` (string, optional): Name of the pet if donating to a specific pet

**Usage:**
```tsx
const [isModalOpen, setIsModalOpen] = useState(false);

<DonationModal
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  recipientId="org-123"
  recipientName="Happy Paws Shelter"
  listingId="pet-456"
  listingName="Max"
/>
```

## API Integration

The components integrate with the following backend endpoints:

- `GET /api/donations/calculate-fees?amount={amount}` - Calculate fee breakdown
- `POST /api/donations` - Submit a new donation
- `GET /api/donations/:id` - Fetch donation details

## Styling

Components use the Modern Java Swing-inspired theme with:
- Tailwind CSS utility classes
- Custom CSS classes from `globals.css`
- Consistent color scheme (primary blue: #0066CC)
- Form validation error states
- Loading and disabled states

## Form Validation

The DonationForm includes comprehensive validation:
- Required fields: amount, payment method
- Amount must be a positive number ≥ $1
- Real-time error display
- Submit button disabled during validation errors

## Payment Integration

**Note:** The current implementation creates a donation record and simulates payment processing. In production, this should be integrated with:

1. **Stripe**: Redirect to Stripe Checkout or use Stripe Elements for card payments
2. **M-Pesa**: Integrate with M-Pesa API for mobile money payments

The payment gateway should call the webhook endpoint `/api/donations/:id/process-payment` to update the donation status after payment completion.

## Requirements Validation

This implementation satisfies the following requirements:

- **Requirement 7.1**: Donation form with amount input and payment information
- **Requirement 7.2**: Confirmation notifications to donor and recipient
- **Requirement 7.4**: Anonymous donation option

## Future Enhancements

- Stripe Elements integration for card payments
- M-Pesa payment flow integration
- Recurring donation support
- Donation history display
- Tax receipt generation
- Social sharing of donations
