# PawsConnect Kenya - Setup Guide

This guide will help you set up the PawsConnect Kenya development environment.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- **Git** - [Download](https://git-scm.com/)

## Step-by-Step Setup

### 1. Clone the Repository (if applicable)

```bash
git clone <repository-url>
cd pawsconnect-kenya
```

### 2. Install Dependencies

Install all dependencies for both backend and frontend:

```bash
npm run install:all
```

This will install:
- Root workspace dependencies
- Backend dependencies (Express, TypeScript, Jest, fast-check, etc.)
- Frontend dependencies (Next.js, React, Tailwind CSS, etc.)

### 3. Set Up PostgreSQL Database

#### Create Database

```bash
# Using psql command line
psql -U postgres
CREATE DATABASE pawsconnect_dev;
\q

# Or using createdb command
createdb -U postgres pawsconnect_dev
```

#### Create Test Database (optional but recommended)

```bash
createdb -U postgres pawsconnect_test
```

### 4. Configure Environment Variables

#### Backend Configuration

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your settings:

```env
NODE_ENV=development
PORT=3000
API_BASE_URL=http://localhost:3000

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=pawsconnect_dev
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_SSL=false

# Authentication
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# Other settings...
```

#### Frontend Configuration

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

### 5. Run Database Migrations

```bash
cd backend
npm run migrate
```

This will create all necessary database tables and indexes.

### 6. Verify Setup

Run the setup tests to ensure everything is configured correctly:

#### Backend Tests

```bash
cd backend
npm test
```

You should see all tests passing, including:
- TypeScript configuration tests
- Jest configuration tests
- fast-check integration tests
- Environment configuration tests
- Database connection tests
- Type definitions tests
- Error classes tests

#### Frontend Tests

```bash
cd ../frontend
npm test
```

You should see all tests passing, including:
- TypeScript configuration tests
- Jest configuration tests
- fast-check integration tests

### 7. Start Development Servers

Open two terminal windows:

#### Terminal 1 - Backend Server

```bash
npm run dev:backend
```

The backend API will start on http://localhost:3000

#### Terminal 2 - Frontend Server

```bash
npm run dev:frontend
```

The frontend will start on http://localhost:3001

### 8. Verify Everything Works

1. Open http://localhost:3000/health in your browser
   - You should see: `{"status":"ok","timestamp":"..."}`

2. Open http://localhost:3001 in your browser
   - You should see the PawsConnect Kenya homepage

## Common Issues and Solutions

### Issue: PostgreSQL Connection Error

**Error**: `ECONNREFUSED` or `password authentication failed`

**Solution**:
1. Ensure PostgreSQL is running: `pg_ctl status`
2. Check your database credentials in `backend/.env`
3. Verify the database exists: `psql -U postgres -l`

### Issue: Port Already in Use

**Error**: `EADDRINUSE: address already in use :::3000`

**Solution**:
1. Change the port in `backend/.env` (e.g., `PORT=3001`)
2. Or kill the process using the port:
   ```bash
   # Find process
   lsof -i :3000
   # Kill process
   kill -9 <PID>
   ```

### Issue: Module Not Found

**Error**: `Cannot find module 'xyz'`

**Solution**:
```bash
# Clean install
rm -rf node_modules backend/node_modules frontend/node_modules
rm package-lock.json backend/package-lock.json frontend/package-lock.json
npm run install:all
```

### Issue: TypeScript Compilation Errors

**Solution**:
```bash
# Rebuild TypeScript
cd backend
npm run build

cd ../frontend
npm run build
```

## Next Steps

After successful setup:

1. Review the [README.md](./README.md) for project overview
2. Check the feature specifications in `.kiro/specs/pawsconnect-kenya/`
3. Review the task list in `.kiro/specs/pawsconnect-kenya/tasks.md`
4. Start implementing features following the task order

## Development Workflow

1. Create a new branch for your feature
2. Implement the feature following the task specifications
3. Write both unit tests and property-based tests
4. Run tests: `npm test`
5. Run linting: `npm run lint`
6. Format code: `npm run format`
7. Commit your changes
8. Create a pull request

## Testing

### Run All Tests

```bash
npm test
```

### Run Backend Tests Only

```bash
npm run test:backend
```

### Run Frontend Tests Only

```bash
npm run test:frontend
```

### Run Tests in Watch Mode

```bash
cd backend
npm run test:watch

# Or for frontend
cd frontend
npm run test:watch
```

### Check Test Coverage

```bash
cd backend
npm run test:coverage
```

## Code Quality

### Linting

```bash
npm run lint
```

### Formatting

```bash
npm run format
```

## Database Management

### Run Migrations

```bash
cd backend
npm run migrate
```

### Create New Migration

1. Create a new file in `backend/src/database/migrations/`
2. Name it with format: `XXX_description.sql` (e.g., `002_add_user_preferences.sql`)
3. Write your SQL migration
4. Run: `npm run migrate`

### Reset Database (Development Only)

```bash
dropdb pawsconnect_dev
createdb pawsconnect_dev
cd backend
npm run migrate
```

## Getting Help

If you encounter issues not covered here:

1. Check the [README.md](./README.md)
2. Review the error logs carefully
3. Search for similar issues in the project documentation
4. Ask for help from the team

## Success Checklist

- [ ] Node.js and npm installed
- [ ] PostgreSQL installed and running
- [ ] Database created
- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Migrations run successfully
- [ ] Backend tests passing
- [ ] Frontend tests passing
- [ ] Backend server running on port 3000
- [ ] Frontend server running on port 3001
- [ ] Health check endpoint responding
- [ ] Homepage loading correctly

Congratulations! Your development environment is ready. 🎉
