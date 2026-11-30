import { Customer } from '../models/Customer.js';
import { Order } from '../models/Order.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';
import { buildIdOrFieldFilter } from '../utils/helpers.js';

/**
 * Normalizes a phone string by extracting its last 10 digits for flexible matching.
 */
const extractPhoneDigits = (phone = '') => phone.replace(/[^0-9]/g, '').slice(-10);

/**
 * Builds a MongoDB query matching orders belonging to a given customer (by phone or email).
 */
const buildCustomerOrderQuery = (customer) => {
  const orConditions = [];
  if (customer.phone) {
    orConditions.push({ 'customer.phone': customer.phone });
    const digits = extractPhoneDigits(customer.phone);
    if (digits.length >= 7) {
      orConditions.push({ 'customer.phone': new RegExp(`${digits}$`) });
    }
  }
  if (customer.email) {
    orConditions.push({ 'customer.email': customer.email.toLowerCase() });
  }
  return orConditions.length > 0 ? { $or: orConditions } : { _id: null };
};

const formatCustomerPayload = (customer) => ({
  id: customer._id,
  name: customer.name,
  phone: customer.phone,
  email: customer.email,
  city: customer.city,
  address: customer.address,
  wishlist: customer.wishlist || [],
  totalOrders: customer.totalOrders || 0,
  totalSpent: customer.totalSpent || 0,
  tier: customer.tier || 'Bronze',
  lastOrderDate: customer.lastOrderDate,
});

/**
 * @desc    Register a new customer account (or upgrade an existing guest CRM record)
 * @route   POST /api/customer-auth/register
 * @access  Public
 */
export const registerCustomer = asyncHandler(async (req, res) => {
  const { name, phone, email, password, city, address } = req.body;

  if (!name || !phone || !password) {
    res.status(400);
    throw new Error('Full name, phone number, and password are required.');
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters.');
  }

  const cleanPhone = phone.trim();
  const cleanEmail = email ? email.trim().toLowerCase() : '';
  const digits = extractPhoneDigits(cleanPhone);

  // Check if customer already exists by phone or email
  const lookupOr = [{ phone: cleanPhone }];
  if (digits.length >= 7) lookupOr.push({ phone: new RegExp(`${digits}$`) });
  if (cleanEmail) lookupOr.push({ email: cleanEmail });

  let customer = await Customer.findOne({ $or: lookupOr }).select('+password');

  if (customer && customer.password) {
    res.status(409);
    throw new Error('An account with this phone or email already exists. Please sign in.');
  }

  if (customer) {
    // Upgrade existing guest CRM record with account credentials
    customer.name = name.trim();
    if (cleanEmail) customer.email = cleanEmail;
    customer.password = password;
    if (city) customer.city = city.trim();
    if (address) customer.address = address.trim();
    await customer.save();
  } else {
    customer = await Customer.create({
      name: name.trim(),
      phone: cleanPhone,
      email: cleanEmail,
      password,
      city: city?.trim() || 'Kathmandu',
      address: address?.trim() || '',
    });
  }

  const orders = await Order.find(buildCustomerOrderQuery(customer)).sort({ date: -1 });

  res.status(201).json({
    success: true,
    message: `Welcome to Nepal Fashion KTM, ${customer.name}!`,
    token: generateToken(customer._id),
    customer: formatCustomerPayload(customer),
    orders,
  });
});

/**
 * @desc    Login customer with email or phone number + password
 * @route   POST /api/customer-auth/login
 * @access  Public
 */
export const loginCustomer = asyncHandler(async (req, res) => {
  const { identifier, email, password } = req.body;
  const loginId = (identifier || email || '').trim();

  if (!loginId || !password) {
    res.status(400);
    throw new Error('Please provide your email/phone and password.');
  }

  const lower = loginId.toLowerCase();
  const digits = extractPhoneDigits(loginId);

  const orQuery = [{ email: lower }, { phone: loginId }];
  if (digits.length >= 7) {
    orQuery.push({ phone: new RegExp(`${digits}$`) });
  }

  const customer = await Customer.findOne({ $or: orQuery }).select('+password');

  if (!customer || !customer.password || !(await customer.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email/phone or password.');
  }

  const orders = await Order.find(buildCustomerOrderQuery(customer)).sort({ date: -1 });

  res.json({
    success: true,
    message: `Welcome back, ${customer.name}!`,
    token: generateToken(customer._id),
    customer: formatCustomerPayload(customer),
    orders,
  });
});

/**
 * @desc    Get current logged-in customer profile & orders
 * @route   GET /api/customer-auth/me
 * @access  Private (Customer)
 */
export const getCustomerProfile = asyncHandler(async (req, res) => {
  const orders = await Order.find(buildCustomerOrderQuery(req.customer)).sort({ date: -1 });

  res.json({
    success: true,
    customer: formatCustomerPayload(req.customer),
    orders,
  });
});

/**
 * @desc    Update customer profile, delivery address, or wishlist
 * @route   PUT /api/customer-auth/profile
 * @access  Private (Customer)
 */
export const updateCustomerProfile = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.customer._id);
  if (!customer) {
    res.status(404);
    throw new Error('Customer account not found.');
  }

  const { name, email, city, address, wishlist } = req.body;
  if (name) customer.name = name.trim();
  if (email !== undefined) customer.email = email.trim().toLowerCase();
  if (city !== undefined) customer.city = city.trim();
  if (address !== undefined) customer.address = address.trim();
  if (Array.isArray(wishlist)) customer.wishlist = wishlist;

  await customer.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    customer: formatCustomerPayload(customer),
  });
});

/**
 * @desc    Get all orders belonging to logged-in customer
 * @route   GET /api/customer-auth/orders
 * @access  Private (Customer)
 */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find(buildCustomerOrderQuery(req.customer)).sort({ date: -1 });

  res.json({
    success: true,
    count: orders.length,
    orders,
  });
});

/**
 * @desc    Get single order details belonging to logged-in customer
 * @route   GET /api/customer-auth/orders/:id
 * @access  Private (Customer)
 */
export const getMyOrderDetails = asyncHandler(async (req, res) => {
  const order = await Order.findOne(buildIdOrFieldFilter(req.params.id, 'orderNumber'));
  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  const customerDigits = extractPhoneDigits(req.customer.phone);
  const orderDigits = extractPhoneDigits(order.customer.phone);
  const ownsByPhone = customerDigits && orderDigits && customerDigits === orderDigits;
  const ownsByEmail =
    req.customer.email &&
    order.customer.email &&
    req.customer.email.toLowerCase() === order.customer.email.toLowerCase();

  if (!ownsByPhone && !ownsByEmail) {
    res.status(403);
    throw new Error('You do not have access to this order.');
  }

  res.json({
    success: true,
    order,
  });
});

/**
 * @desc    Allow customer to cancel a Pending order
 * @route   PATCH /api/customer-auth/orders/:id/cancel
 * @access  Private (Customer)
 */
export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne(buildIdOrFieldFilter(req.params.id, 'orderNumber'));
  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  const customerDigits = extractPhoneDigits(req.customer.phone);
  const orderDigits = extractPhoneDigits(order.customer.phone);
  const ownsByPhone = customerDigits && orderDigits && customerDigits === orderDigits;
  const ownsByEmail =
    req.customer.email &&
    order.customer.email &&
    req.customer.email.toLowerCase() === order.customer.email.toLowerCase();

  if (!ownsByPhone && !ownsByEmail) {
    res.status(403);
    throw new Error('You do not have permission to modify this order.');
  }

  if (order.orderStatus !== 'Pending') {
    res.status(400);
    throw new Error(`Order cannot be cancelled because it is already "${order.orderStatus}".`);
  }

  order.orderStatus = 'Cancelled';
  await order.save();

  res.json({
    success: true,
    message: `Order ${order.orderNumber} has been cancelled.`,
    order,
  });
});
