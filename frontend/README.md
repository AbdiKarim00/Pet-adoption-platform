# PawsConnect Kenya - Frontend

Modern React/Next.js frontend application for the PawsConnect Kenya pet adoption platform.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Modern Java Swing Theme)
- **Authentication**: NextAuth.js v5 (Auth.js)
- **HTTP Client**: Axios
- **Testing**: Jest + React Testing Library + fast-check (PBT)

## Features

- ✅ Next.js 14 with App Router
- ✅ TypeScript with strict type checking
- ✅ Modern Java Swing-inspired UI theme
- ✅ Auth.js (NextAuth.js) with OAuth providers:
  - Google
  - Facebook
  - Twitter/X
  - GitHub
  - Email/Password (Credentials)
- ✅ API client with interceptors
- ✅ Verified Badge component (blue paw icon #0066CC)
- ✅ Base layout components (Header, Footer, MainLayout)
- ✅ Reusable UI components (Button, Input, Select, Card, Modal)
- ✅ Session management
- ✅ Responsive design

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on http://localhost:3000

### Installation

```bash
cd frontend
npm install
```

### Environment Setup

Copy `.env.example` to `.env.local` and configure:

```bash
cp .env.example .env.local
```

Required environment variables:

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=your-secret-key-here

# OAuth Providers (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
# ... other OAuth providers
```

### Development

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Build

```bash
npm run build
npm start
```

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   │   └── auth/          # NextAuth.js routes
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── layout/            # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── MainLayout.tsx
│   │   ├── ui/                # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Modal.tsx
│   │   ├── VerifiedBadge.tsx  # Verified organization badge
│   │   └── SessionProvider.tsx
│   ├── lib/                   # Utilities and configurations
│   │   ├── api.ts             # API client
│   │   └── auth.ts            # Auth configuration
│   ├── types/                 # TypeScript type definitions
│   │   ├── index.ts           # Data models
│   │   └── next-auth.d.ts     # NextAuth type extensions
│   └── __tests__/             # Test files
├── public/                    # Static assets
├── .env.example               # Environment variables template
├── next.config.js             # Next.js configuration
├── tailwind.config.ts         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # Dependencies
```

## Design System

### Modern Java Swing Theme

The UI follows a Modern Java Swing-inspired design with:

- Professional desktop application aesthetics
- Clean, structured layouts
- Consistent component styling
- Accessible color palette
- Responsive design patterns

### Color Palette

- **Primary Blue**: #0066CC (verified badge, primary actions)
- **Neutral Grays**: #F9FAFB to #111827 (backgrounds, text)
- **Semantic Colors**: Success (#10B981), Warning (#F59E0B), Error (#EF4444)

### Components

All components follow the design system with consistent:
- Button styles (primary, secondary, success, danger)
- Input fields with validation states
- Cards and panels
- Modals and overlays
- Tables and lists
- Badges and indicators

## Authentication

The application uses NextAuth.js v5 (Auth.js) with support for:

1. **Credentials Provider**: Email/password authentication
2. **OAuth Providers**: Google, Facebook, Twitter, GitHub

Users can sign in with any configured provider, and OAuth accounts are automatically linked to the backend API.

## API Integration

The API client (`src/lib/api.ts`) provides:

- Automatic token management
- Request/response interceptors
- Error handling
- File upload support
- Type-safe requests

Example usage:

```typescript
import { apiClient } from '@/lib/api';

// GET request
const pets = await apiClient.get('/api/pets');

// POST request
const newPet = await apiClient.post('/api/pets', petData);

// File upload
await apiClient.uploadFile('/api/upload', file, (progress) => {
  console.log(`Upload progress: ${progress}%`);
});
```

## Next Steps

The following UI components need to be implemented:

- [ ] Authentication UI (login, register)
- [ ] Organization profile UI
- [ ] Pet listing management UI
- [ ] Pet search and discovery UI
- [ ] Adoption application UI
- [ ] Health records UI
- [ ] Donation UI
- [ ] Foster network UI
- [ ] Featured listings UI
- [ ] Notification UI
- [ ] Admin dashboard UI

See `tasks.md` in the spec directory for detailed implementation tasks.
