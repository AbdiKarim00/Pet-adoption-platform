import { Request, Response, NextFunction } from 'express';
import config from '../config';

/**
 * Middleware to enforce HTTPS connections in production
 * Redirects HTTP requests to HTTPS
 */
export const enforceHTTPS = (req: Request, res: Response, next: NextFunction): void => {
  // Skip HTTPS enforcement in development mode
  if (config.env === 'development') {
    next();
    return;
  }

  // Check if the request is already secure
  const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';

  if (!isSecure) {
    // Redirect to HTTPS
    const httpsUrl = `https://${req.headers.host}${req.url}`;
    res.redirect(301, httpsUrl);
    return;
  }

  next();
};

/**
 * Middleware to set comprehensive security headers
 */
export const setSecurityHeaders = (_req: Request, res: Response, next: NextFunction): void => {
  // Strict-Transport-Security (HSTS) - enforce HTTPS
  if (config.env === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  // X-Frame-Options - prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // X-Content-Type-Options - prevent MIME sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // X-XSS-Protection - enable XSS filter (legacy browsers)
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Content-Security-Policy - prevent XSS and injection attacks
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Adjust based on frontend needs
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ];
  res.setHeader('Content-Security-Policy', cspDirectives.join('; '));

  // Referrer-Policy - control referrer information
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions-Policy - control browser features
  const permissionsPolicy = [
    'geolocation=(self)',
    'microphone=()',
    'camera=()',
    'payment=(self)',
    'usb=()',
    'magnetometer=()',
    'gyroscope=()',
    'accelerometer=()',
  ];
  res.setHeader('Permissions-Policy', permissionsPolicy.join(', '));

  // X-DNS-Prefetch-Control - control DNS prefetching
  res.setHeader('X-DNS-Prefetch-Control', 'off');

  // X-Download-Options - prevent file downloads from opening automatically
  res.setHeader('X-Download-Options', 'noopen');

  // X-Permitted-Cross-Domain-Policies - restrict Adobe Flash/PDF cross-domain
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');

  // Remove X-Powered-By header (security through obscurity)
  res.removeHeader('X-Powered-By');

  next();
};
