# PawsConnect Kenya - Architecture Documentation

## Overview

PawsConnect Kenya is a full-stack web application built with a modern, scalable architecture designed to support pet adoption and rescue coordination in Kenya.

## System Architecture

### Three-Tier Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│                  (Next.js + React Frontend)                  │
│                                                               │
│  - Role-based user interfaces                                │
│  - Public pet browsing                                       │
│  - Authenticated dashboards                                  │
│  - Responsive design (Tailwind CSS)                          │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ REST API (HTTPS)
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                     Application Layer                        │
│                  (Express.js + TypeScript)                   │
│                                                               │
│  - RESTful API endpoints                                     │
│  - Business logic & validation                               │
│  - Authentication & authorization (JWT)                      │
│  - File upload handling                                      │
│  - Payment processing integration                            │
│  - Email notification service                                │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ SQL Queries
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                        Data Layer                            │
│                      (PostgreSQL)                            │
│                                                               │
│  - Relational database (structured data)                     │
│  - Object storage (photos & documents)                       │
│  - Search indexes                                            │
│  - Database migrations                                       │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Runtime | Node.js 18+ | JavaScript runtime |
| Language | TypeScript 5+ | Type-safe development |
| Framework | Express.js | Web application framework |
| Database | PostgreSQL 14+ | Relational data storage |
| ORM/Query | pg (node-postgres) | Database client |
| Authentication | JWT | Stateless authentication |
| Password Hashing | bcrypt | Secure password storage |
| Validation | express-validator | Input validation |
| Testing | Jest | Unit testing framework |
| Property Testing | fast-check | Property-based testing |
| Security | helmet, cors | Security middleware |

### Frontend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Framework | Next.js 14 | React framework with SSR |
| UI Library | React 18 | Component-based UI |
| Language | TypeScript 5+ | Type-safe development |
| Styling | Tailwind CSS | Utility-first CSS |
| HTTP Client | Axios | API communication |
| Testing | Jest + React Testing Library | Component testing |
| Property Testing | fast-check | Property-based testing |

### Development Tools

| Tool | Purpose |
|------|---------|
| ESLint | Code linting |
| Prettier | Code formatting |
| ts-node-dev | Development server with hot reload |
| Git | Version control |

## Project Structure

```
pawsconnect-kenya/
├── backend/                      # Backend API
│   ├── src/
│   │   ├── __tests__/           # Test files
│   │   ├── config/              # Configuration management
│   │   ├── database/            # Database connection & migrations
│   │   │   └── migrations/      # SQL migration files
│   │   ├── types/               # TypeScript type definitions
│   │   ├── utils/               # Utility functions & error classes
│   │   └── index.ts             # Application entry point
│   ├── .env.example             # Environment variables template
│   ├── .eslintrc.js             # ESLint configuration
│   ├── .prettierrc.js           # Prettier configuration
│   ├── jest.config.js           # Jest configuration
│   ├── package.json             # Backend dependencies
│   └── tsconfig.json            # TypeScript configuration
│
├── frontend/                     # Frontend application
│   ├── src/
│   │   ├── __tests__/           # Test files
│   │   └── app/                 # Next.js app directory
│   │       ├── layout.tsx       # Root layout
│   │       ├── page.tsx         # Home page
│   │       └── globals.css      # Global styles
│   ├── .env.example             # Environment variables template
│   ├── .eslintrc.json           # ESLint configuration
│   ├── .prettierrc.js           # Prettier configuration
│   ├── jest.config.js           # Jest configuration
│   ├── jest.setup.js            # Jest setup file
│   ├── next.config.js           # Next.js configuration
│   ├── package.json             # Frontend dependencies
│   ├── postcss.config.js        # PostCSS configuration
│   ├── tailwind.config.ts       # Tailwind CSS configuration
│   └── tsconfig.json            # TypeScript configuration
│
├── .kiro/specs/                  # Feature specifications
│   └── pawsconnect-kenya/
│       ├── requirements.md       # Requirements document
│       ├── design.md            # Design document
│       └── tasks.md             # Implementation tasks
│
├── .gitignore                    # Git ignore rules
├── package.json                  # Root workspace configuration
├── README.md                     # Project overview
├── SETUP.md                      # Setup instructions
└── ARCHITECTURE.md              # This file
```

## Core Components

### 1. User Management Component
- User registration and authentication
- Role-based access control (RBAC)
- Profile management
- Password security with bcrypt

### 2. Verification Component
- Organization profile creation
- Document submission and storage
- Admin verification workflow
- Verification status tracking

### 3. Pet Listing Component
- Pet profile creation and management
- Photo upload and storage
- Listing status management
- Listing history tracking

### 4. Search and Discovery Component
- Pet search with filters
- Keyword search
- Search result ranking
- Featured listing boost

### 5. Adoption Application Component
- Application submission
- Application workflow management
- Status tracking
- Duplicate prevention

### 6. Health Records Component
- Medical history tracking
- Vaccination records
- Document storage
- Vaccination status calculation

### 7. Donation Component
- Payment processing
- Transaction recording
- Fee calculation
- Anonymous donation support

### 8. Foster Network Component
- Foster profile management
- Foster search and matching
- Placement tracking
- Foster history

### 9. Featured Listings Component
- Featured listing management
- Subscription tier enforcement
- Expiration tracking
- Search result boosting

### 10. Notification Component
- Multi-channel delivery (email + in-app)
- Notification templating
- Delivery tracking
- User preferences

### 11. Administrative Dashboard Component
- Platform metrics
- Report generation
- Verification queue
- Audit logging

## Database Schema

### Core Tables

1. **users** - User accounts and authentication
2. **organization_profiles** - Shelter and rescuer profiles
3. **pet_listings** - Available pets
4. **applications** - Adoption applications
5. **health_records** - Pet medical history
6. **donations** - Financial contributions
7. **foster_profiles** - Foster caregiver profiles
8. **placements** - Foster placements
9. **notifications** - User notifications
10. **audit_logs** - Admin action tracking

### Key Relationships

- Users → Organization Profiles (1:1)
- Organization Profiles → Pet Listings (1:N)
- Pet Listings → Applications (1:N)
- Pet Listings → Health Records (1:N)
- Users → Applications (1:N)
- Users → Foster Profiles (1:1)
- Foster Profiles → Placements (1:N)
- Pet Listings → Placements (1:N)

## API Design

### RESTful Conventions

All API endpoints follow REST principles:

- `GET` - Retrieve resources
- `POST` - Create resources
- `PUT/PATCH` - Update resources
- `DELETE` - Delete resources

### Authentication

- JWT tokens for stateless authentication
- Token expiration: 7 days (configurable)
- Refresh token mechanism (to be implemented)

### Authorization

Role-based access control:

- **Adopter**: Browse pets, submit applications
- **Shelter Staff**: Manage listings, review applications
- **Rescuer**: Manage listings, review applications
- **Foster**: Manage foster profile, view placements
- **Admin**: Full platform access, verification, reports

### Error Handling

Consistent error response format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "specific field that caused error",
      "reason": "detailed reason for error"
    }
  }
}
```

## Security

### Authentication & Authorization
- JWT-based authentication
- bcrypt password hashing (10 rounds)
- Role-based access control
- Protected routes middleware

### Data Protection
- HTTPS for all communications
- SQL injection prevention (parameterized queries)
- XSS protection (helmet middleware)
- CORS configuration
- Input validation and sanitization

### Privacy
- PII encryption at rest
- Account deletion with anonymization
- Contact information access control
- GDPR compliance considerations

## Testing Strategy

### Dual Testing Approach

1. **Unit Tests**
   - Specific examples
   - Edge cases
   - Error conditions
   - Integration points

2. **Property-Based Tests**
   - Universal properties
   - Random input generation
   - 100+ iterations per test
   - Invariant verification

### Test Coverage Requirements

- Minimum 80% code coverage
- All 50 correctness properties tested
- Critical user flows covered
- Error handling tested

### Testing Tools

- **Jest**: Test runner and assertion library
- **fast-check**: Property-based testing
- **React Testing Library**: Component testing
- **Supertest**: API endpoint testing (to be added)

## Deployment Architecture (Future)

### Production Environment

```
┌─────────────────────────────────────────────────────────────┐
│                         Load Balancer                        │
│                          (Nginx)                             │
└───────────────────────────┬─────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
┌───────────────▼──────┐   ┌───────────▼──────────┐
│   Frontend Server    │   │   Backend API Server │
│   (Next.js SSR)      │   │   (Express.js)       │
│   Port: 3001         │   │   Port: 3000         │
└──────────────────────┘   └───────────┬──────────┘
                                       │
                           ┌───────────┴───────────┐
                           │                       │
                ┌──────────▼─────────┐  ┌─────────▼────────┐
                │  PostgreSQL DB     │  │  Object Storage  │
                │  (Primary)         │  │  (S3/MinIO)      │
                └────────────────────┘  └──────────────────┘
```

### Scalability Considerations

- Horizontal scaling of API servers
- Database read replicas
- CDN for static assets
- Caching layer (Redis)
- Message queue for async tasks

## Development Workflow

1. **Feature Development**
   - Review specifications in `.kiro/specs/`
   - Implement following task list
   - Write tests (unit + property-based)
   - Run linting and formatting

2. **Testing**
   - Run unit tests: `npm test`
   - Check coverage: `npm run test:coverage`
   - Verify all tests pass

3. **Code Quality**
   - Lint: `npm run lint`
   - Format: `npm run format`
   - TypeScript strict mode compliance

4. **Database Changes**
   - Create migration file
   - Test migration locally
   - Run: `npm run migrate`

5. **Commit & Deploy**
   - Commit with meaningful message
   - Create pull request
   - Code review
   - Merge to main
   - Deploy to staging/production

## Performance Considerations

### Backend
- Database query optimization
- Connection pooling
- Caching frequently accessed data
- Pagination for large result sets
- Async operations for I/O

### Frontend
- Code splitting
- Lazy loading
- Image optimization
- Static generation where possible
- Client-side caching

## Monitoring & Logging

### Application Logging
- Request/response logging
- Error logging with stack traces
- Database query logging
- Performance metrics

### Audit Logging
- All admin actions
- Verification decisions
- Application approvals/rejections
- Donation transactions

## Future Enhancements

1. **Real-time Features**
   - WebSocket for live notifications
   - Real-time chat between adopters and shelters

2. **Advanced Search**
   - Elasticsearch integration
   - Geolocation-based search
   - AI-powered pet matching

3. **Mobile Applications**
   - React Native mobile apps
   - Push notifications

4. **Analytics**
   - User behavior tracking
   - Adoption success metrics
   - Platform usage analytics

5. **Integrations**
   - Social media sharing
   - Calendar integration for appointments
   - SMS notifications

## Conclusion

This architecture provides a solid foundation for the PawsConnect Kenya platform, with room for growth and scalability. The modular design allows for incremental development and easy maintenance.
