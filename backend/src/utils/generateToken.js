import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT token for an authenticated admin user.
 */
export const generateToken = (adminId) => {
  const secret = process.env.JWT_SECRET || 'nepal_fashion_ktm_dev_jwt_secret_2026';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign({ id: adminId }, secret, { expiresIn });
};
