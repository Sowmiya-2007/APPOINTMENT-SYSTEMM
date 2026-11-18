const crypto = require('crypto');

/**
 * Generate a unique, user-friendly appointment booking reference
 * Format: APT-YYYYMM-XXXX (e.g. APT-202611-8F2B)
 */
function generateBookingReference() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 hex chars
  return `APT-${year}${month}-${randomChars}`;
}

module.exports = {
  generateBookingReference,
};
