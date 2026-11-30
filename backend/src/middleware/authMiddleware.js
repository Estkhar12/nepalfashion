import jwt from 'jsonwebtoken';
import { AdminUser } from '../models/AdminUser.js';
import { Customer } from '../models/Customer.js';

/**
 * Protects admin endpoints by validating the Bearer JWT token.
 */
export const protectAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized. Missing Bearer token.'));
  }

  try {
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'nepal_fashion_ktm_dev_jwt_secret_2026';
    const decoded = jwt.verify(token, secret);

    const admin = await AdminUser.findById(decoded.id).select('-password');
    if (!admin || !admin.isActive) {
      res.status(401);
      return next(new Error('Not authorized. Admin account is inactive or not found.'));
    }

    req.admin = admin;
    next();
  } catch (error) {
    res.status(401);
    next(new Error('Not authorized. Invalid or expired token.'));
  }
};

/**
 * Protects customer endpoints by validating the Bearer JWT token.
 */
export const protectCustomer = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Please sign in to your customer account.'));
  }

  try {
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'nepal_fashion_ktm_dev_jwt_secret_2026';
    const decoded = jwt.verify(token, secret);

    const customer = await Customer.findById(decoded.id).select('-password');
    if (!customer) {
      res.status(401);
      return next(new Error('Customer account not found. Please sign in again.'));
    }

    req.customer = customer;
    next();
  } catch (error) {
    res.status(401);
    next(new Error('Session expired. Please sign in again.'));
  }
};

/**
 * Protects order creation so only signed-in Customers or authenticated Admins can place orders.
 */
export const protectCustomerOrAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(
      new Error('Authentication required. Please sign in to your customer account before confirming an order.')
    );
  }

  try {
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'nepal_fashion_ktm_dev_jwt_secret_2026';
    const decoded = jwt.verify(token, secret);

    const admin = await AdminUser.findById(decoded.id).select('-password');
    if (admin && admin.isActive) {
      req.admin = admin;
      return next();
    }

    const customer = await Customer.findById(decoded.id).select('-password');
    if (customer) {
      req.customer = customer;
      return next();
    }

    res.status(401);
    return next(new Error('Account session invalid. Please sign in again to confirm your order.'));
  } catch (error) {
    res.status(401);
    next(new Error('Session expired. Please sign in again to confirm your order.'));
  }
};

/**
 * Restricts access to specific admin roles (e.g., Super Admin).
 */
export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.admin || !allowedRoles.includes(req.admin.role)) {
    res.status(403);
    return next(new Error('Forbidden. You do not have permission for this action.'));
  }
  next();
};
