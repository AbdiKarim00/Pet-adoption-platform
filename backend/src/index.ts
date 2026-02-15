import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import config from './config';
import logger, { stream } from './utils/logger';
import { enforceHTTPS, setSecurityHeaders } from './middleware/https.middleware';
import { requestContext } from './middleware/requestContext.middleware';
import { apiLimiter } from './middleware/rateLimiter.middleware';
import { csrfTokenGenerator } from './middleware/csrf.middleware';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import organizationRoutes from './routes/organization.routes';
import petListingRoutes from './routes/petListing.routes';
import applicationRoutes from './routes/application.routes';
import healthRecordRoutes from './routes/healthRecord.routes';
import donationRoutes from './routes/donation.routes';
import fosterRoutes from './routes/foster.routes';
import placementRoutes from './routes/placement.routes';
import notificationRoutes from './routes/notification.routes';
import adminRoutes from './routes/admin.routes';
import regionRoutes from './routes/region.routes';
import publicRoutes from './routes/public.routes';

const app: Application = express();

// Security middleware - HTTPS enforcement and security headers
app.use(enforceHTTPS);
app.use(setSecurityHeaders);

// Request context middleware (adds request ID and timing)
app.use(requestContext);

// HTTP request logging with Morgan
app.use(morgan(
  ':method :url :status :res[content-length] - :response-time ms',
  { stream }
));

// Middleware
app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));
app.use(express.json({ limit: '100kb' })); // Add size limit
app.use(express.urlencoded({ extended: true, limit: '100kb' })); // Add size limit
app.use(cookieParser()); // Parse cookies for CSRF protection

// CSRF token generator middleware (generates token on all requests)
app.use(csrfTokenGenerator);

// Apply rate limiting to all API routes
app.use('/api', apiLimiter);

// Health check endpoint (no rate limiting)
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.get('/api', (_req: Request, res: Response) => {
  res.json({ message: 'PawsConnect Kenya API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/listings', petListingRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/health-records', healthRecordRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/fosters', fosterRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/regions', regionRoutes);
app.use('/api/public', publicRoutes);

// 404 handler - must come after all routes
app.use(notFoundHandler);

// Global error handler - must be the last middleware
app.use(errorHandler);

// Start server
const PORT = config.port;
const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '0.0.0.0';
app.listen(PORT, HOST, () => {
  logger.info(`Server started`, {
    port: PORT,
    host: HOST,
    environment: config.env,
    nodeVersion: process.version,
  });
});

export default app;
