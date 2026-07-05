/**
 * Rate Limiter Middleware
 * 
 * Configurable rate limiting for different endpoint categories.
 * Prevents abuse and ensures fair API usage.
 */

const rateLimit = require('express-rate-limit');

// General API rate limit
const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again in a minute.',
    retryAfter: 60,
  },
  keyGenerator: (req) => {
    return req.user?.id || req.ip;
  },
});

// Strict rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait before trying again.',
    retryAfter: 60,
  },
  skipSuccessfulRequests: false,
});

// AI endpoint rate limit
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI rate limit reached. Please wait before making more AI requests.',
    retryAfter: 60,
  },
  keyGenerator: (req) => {
    return req.user?.id || req.ip;
  },
});

// Heavy operation rate limit (reports, exports)
const heavyLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many export/report requests. Please wait.',
    retryAfter: 300,
  },
  keyGenerator: (req) => {
    return req.user?.id || req.ip;
  },
});

// QR Scan rate limit (prevent brute forcing)
const qrScanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 scans per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many scan attempts. Please wait.',
    retryAfter: 900,
  },
  keyGenerator: (req) => {
    return req.user?.id || req.ip;
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
  aiLimiter,
  heavyLimiter,
  qrScanLimiter,
};
