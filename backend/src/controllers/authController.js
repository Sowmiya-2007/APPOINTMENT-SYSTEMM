const UserModel = require('../models/userModel');
const { signToken, extractBearerToken, verifyJwt } = require('../middleware/auth');

async function performPortalLogin(req, res, expectedRole = null) {
  const { email, password } = req.body;
  const userRecord = await UserModel.findByEmail(email);

  if (!userRecord || !userRecord.is_active) {
    return res.status(401).json({
      success: false,
      error: 'Invalid email or password.',
    });
  }

  const isMatch = await UserModel.verifyPassword(password, userRecord.password_hash);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      error: 'Invalid email or password.',
    });
  }

  if (expectedRole && userRecord.role !== expectedRole) {
    const msg =
      expectedRole === 'ADMIN'
        ? 'Access denied: Customer accounts cannot sign in through the Admin Login portal.'
        : 'Access denied: Administrator accounts must sign in through the Admin Login portal.';
    return res.status(403).json({
      success: false,
      error: msg,
    });
  }

  const user = UserModel.sanitizeUser(userRecord);
  const token = signToken(user);

  return res.json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      user,
      token,
    },
  });
}

const AuthController = {
  async register(req, res, next) {
    try {
      const { name, email, phone, password } = req.body;
      // Public registration always creates CUSTOMER accounts regardless of request body
      const user = await UserModel.create({
        name,
        email,
        phone: phone || '',
        password,
      });

      const token = signToken(user);

      res.status(201).json({
        success: true,
        message: 'Customer account created successfully.',
        data: {
          user,
          token,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      await performPortalLogin(req, res, null);
    } catch (err) {
      next(err);
    }
  },

  async adminLogin(req, res, next) {
    try {
      await performPortalLogin(req, res, 'ADMIN');
    } catch (err) {
      next(err);
    }
  },

  async customerLogin(req, res, next) {
    try {
      await performPortalLogin(req, res, 'CUSTOMER');
    } catch (err) {
      next(err);
    }
  },

  async me(req, res) {
    res.json({
      success: true,
      data: {
        user: req.user,
      },
    });
  },

  async logout(req, res, next) {
    try {
      const token = extractBearerToken(req);
      if (token) {
        try {
          const decoded = verifyJwt(token);
          if (decoded.jti) {
            const expiresAt = decoded.exp
              ? new Date(decoded.exp * 1000)
              : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            await UserModel.revokeToken(decoded.jti, decoded.sub, expiresAt);
          }
        } catch (_) {
          // Already expired or invalid token; proceed cleanly with logout
        }
      }

      res.json({
        success: true,
        message: 'Logged out successfully. Session invalidated.',
      });
    } catch (err) {
      next(err);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await UserModel.createPasswordResetToken(email);

      res.json({
        success: true,
        message:
          'If an account exists for that email address, a password reset token has been generated.',
        ...(process.env.NODE_ENV !== 'production' && result
          ? { demo_reset_token: result.resetToken }
          : {}),
      });
    } catch (err) {
      next(err);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;
      const user = await UserModel.resetPasswordWithToken(token, password);

      res.json({
        success: true,
        message: 'Password updated successfully. You can now log in with your new password.',
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AuthController;
