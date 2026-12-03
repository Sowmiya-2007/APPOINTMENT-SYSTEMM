const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const UserModel = require('../models/userModel');

// Ephemeral fallback only if JWT_SECRET is missing in non-production environments
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be configured in production.');
  }
  return EPHEMERAL_DEV_SECRET;
}

function signToken(user) {
  const jti = crypto.randomUUID();
  return jwt.sign(
    {
      jti,
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function verifyJwt(token) {
  return jwt.verify(token, getJwtSecret());
}

/**
 * Authenticate any logged-in user via Bearer JWT and check revocation list
 */
const authenticateUser = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please log in to continue.',
      });
    }

    const decoded = verifyJwt(token);
    if (decoded.jti && (await UserModel.isTokenRevoked(decoded.jti))) {
      return res.status(401).json({
        success: false,
        error: 'Session has been logged out. Please log in again.',
      });
    }

    const user = await UserModel.findById(decoded.sub);
    if (!user || !user.is_active) {
      return res.status(401).json({
        success: false,
        error: 'Session is invalid or account is deactivated. Please log in again.',
      });
    }

    req.user = user;
    req.authPayload = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error:
        err.name === 'TokenExpiredError'
          ? 'Your session has expired. Please log in again.'
          : 'Invalid authentication token. Please log in again.',
    });
  }
};

/**
 * Authorize only ADMIN role (or valid x-admin-key for server-to-server/Postman scripts when no Bearer user is sent)
 */
const authorizeAdmin = async (req, res, next) => {
  const configuredKey = process.env.ADMIN_API_KEY;
  const clientKey = req.headers['x-admin-key'];

  if (!req.user && configuredKey && clientKey && clientKey === configuredKey) {
    return next();
  }

  if (!req.user) {
    return authenticateUser(req, res, () => {
      if (req.user.role !== 'ADMIN') {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: Administrator privileges are required for this action.',
        });
      }
      next();
    });
  }

  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Forbidden: Administrator privileges are required for this action.',
    });
  }

  return next();
};

/**
 * Authorize only CUSTOMER role (Admins are not treated as customers)
 */
const authorizeCustomer = async (req, res, next) => {
  if (!req.user) {
    return authenticateUser(req, res, () => {
      if (req.user.role !== 'CUSTOMER') {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: This endpoint is restricted to customer accounts.',
        });
      }
      next();
    });
  }

  if (req.user.role !== 'CUSTOMER') {
    return res.status(403).json({
      success: false,
      error: 'Forbidden: This endpoint is restricted to customer accounts.',
    });
  }

  return next();
};

/**
 * Attach authenticated user if a valid Bearer token is present; otherwise continue as guest
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) return next();

    const decoded = verifyJwt(token);
    if (decoded.jti && (await UserModel.isTokenRevoked(decoded.jti))) {
      return next();
    }

    const user = await UserModel.findById(decoded.sub);
    if (user && user.is_active) {
      req.user = user;
      req.authPayload = decoded;
    }
  } catch (_) {
    // Ignore invalid optional token and proceed as guest
  }
  next();
};

module.exports = {
  signToken,
  verifyJwt,
  extractBearerToken,
  authenticateUser,
  authorizeAdmin,
  authorizeCustomer,
  optionalAuth,
  // Backward-compatible aliases
  requireAuth: authenticateUser,
  requireAdmin: authorizeAdmin,
};
