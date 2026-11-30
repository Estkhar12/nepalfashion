import { AdminUser } from '../models/AdminUser.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';

/**
 * @desc    Authenticate admin user & return JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide both email/username and password.');
  }

  const normalized = email.trim().toLowerCase();
  const queryEmail = normalized === 'admin' ? 'admin@nepalfashionktm.com' : normalized;

  const admin = await AdminUser.findOne({ email: queryEmail }).select('+password');

  if (!admin || !(await admin.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid admin email or password.');
  }

  if (!admin.isActive) {
    res.status(403);
    throw new Error('Admin account is disabled.');
  }

  res.json({
    success: true,
    token: generateToken(admin._id),
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      store: admin.store,
    },
  });
});

/**
 * @desc    Get currently logged-in admin profile
 * @route   GET /api/auth/me
 * @access  Private (Admin)
 */
export const getAdminProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
  });
});

/**
 * @desc    Update current admin password
 * @route   PUT /api/auth/password
 * @access  Private (Admin)
 */
export const updateAdminPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword || newPassword.length < 6) {
    res.status(400);
    throw new Error('Current password and a new password (min 6 chars) are required.');
  }

  const admin = await AdminUser.findById(req.admin._id).select('+password');
  if (!admin || !(await admin.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect.');
  }

  admin.password = newPassword;
  await admin.save();

  res.json({
    success: true,
    message: 'Admin password updated successfully.',
  });
});
