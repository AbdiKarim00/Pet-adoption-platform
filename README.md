# PawsConnect Kenya

Centralized pet adoption and rescue coordination platform for Kenya.

## Project Structure

```
pawsconnect-kenya/
├── backend/          # Node.js + TypeScript backend API
├── frontend/         # Next.js + React frontend
└── .kiro/specs/      # Feature specifications
```

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## Getting Started

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Backend:
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials and other settings
```

Frontend:
```bash
cd frontend
cp .env.example .env
# Edit .env with your API URL
```

### 3. Set Up Database

Create a PostgreSQL database:
```bash
createdb pawsconnect_dev
```

Run migrations:
```bash
cd backend
npm run migrate
```

### 4. Start Development Servers

Backend (runs on port 3000):
```bash
npm run dev:backend
```

Frontend (runs on port 3001):
```bash
npm run dev:frontend
```

## Testing

Run all tests:
```bash
npm test
```

Run backend tests:
```bash
npm run test:backend
```

Run frontend tests:
```bash
npm run test:frontend
```

## Code Quality

Lint code:
```bash
npm run lint
```

Format code:
```bash
npm run format
```

## Technology Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Testing**: Jest + fast-check (property-based testing)
- **Authentication**: JWT
- **Validation**: express-validator

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Language**: TypeScript
- **Testing**: Jest + React Testing Library + fast-check
- **Styling**: Tailwind CSS (to be configured)

## Architecture

The platform follows a three-tier architecture:
1. **Presentation Layer**: Next.js frontend with role-based UIs
2. **Application Layer**: Express.js REST API with business logic
3. **Data Layer**: PostgreSQL database with migrations

## Development Workflow

1. Review feature specifications in `.kiro/specs/pawsconnect-kenya/`
2. Implement features following the task list in `tasks.md`
3. Write both unit tests and property-based tests
4. Ensure all tests pass before committing
5. Follow TypeScript strict mode guidelines

## Database Migrations

Migrations are located in `backend/src/database/migrations/`.

To create a new migration:
1. Create a new SQL file with format: `XXX_description.sql`
2. Run: `npm run migrate`

## API Documentation

API endpoints will be documented as they are implemented.

Base URL: `http://localhost:3000/api`

Health check: `GET /health`

## Documentation

For detailed information about the project, refer to these documentation files:

- **[Architecture](./ARCHITECTURE.md)** - System design, technology stack, and component overview
- **[Setup Guide](./SETUP.md)** - Development environment setup and configuration
- **[Project Status](./PROJECT_STATUS.md)** - Current progress, timeline, and known issues
- **[Logging Guide](./LOGGING_GUIDE.md)** - Logging implementation and best practices
- **[UI Design Reference](./UI_DESIGN_REFERENCE.md)** - UI/UX design guidelines and standards
- **[Design Upgrades](./design_upgrades.md)** - Design specifications and improvements
- **[Backend Security](./backend/SECURITY_IMPLEMENTATION.md)** - Backend security implementation details
- **[SSL Setup](./backend/SSL_SETUP.md)** - SSL/TLS configuration guide
- **[Audit Report](./DOCUMENTATION_AUDIT_REPORT.md)** - Documentation cleanup audit and inventory

## Contributing

1. Follow the TypeScript style guide
2. Write tests for all new features
3. Maintain 80%+ code coverage
4. Use meaningful commit messages
5. Run linting and formatting before committing

## License

Proprietary - PawsConnect Kenya
