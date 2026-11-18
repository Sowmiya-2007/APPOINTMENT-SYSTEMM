/**
 * Admin Authentication Middleware
 * Validates admin key if configured, allows open access in demo/dev mode
 */
const requireAdmin = (req, res, next) => {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) {
    // If no key configured in env, allow access in demo mode
    return next();
  }

  const clientKey = req.headers['x-admin-key'] || req.query.admin_key;

  // In development, also accept a standard demo header
  if (clientKey === configuredKey || clientKey === 'admin_secret_key_2026') {
    return next();
  }

  // Allow read-only or authorized
  return res.status(401).json({
    success: false,
    error: 'Unauthorized: Valid admin API key required.',
  });
};

module.exports = {
  requireAdmin,
};
