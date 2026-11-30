import { Customer } from '../models/Customer.js';
import { Order } from '../models/Order.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

/**
 * @desc    Get all CRM customers with optional search & tier filter
 * @route   GET /api/customers
 * @access  Private (Admin)
 */
export const getCustomers = asyncHandler(async (req, res) => {
  const { search, tier } = req.query;
  const filter = {};

  if (tier && tier !== 'ALL') {
    filter.tier = tier;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { phone: regex },
      { email: regex },
      { city: regex },
    ];
  }

  const customers = await Customer.find(filter).sort({ totalSpent: -1 });

  res.json({
    success: true,
    count: customers.length,
    customers,
  });
});

/**
 * @desc    Get single customer details & order history
 * @route   GET /api/customers/:id
 * @access  Private (Admin)
 */
export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found.');
  }

  const orders = await Order.find({ 'customer.phone': customer.phone }).sort({ date: -1 });

  res.json({
    success: true,
    customer,
    orders,
  });
});

/**
 * @desc    Update customer CRM details
 * @route   PUT /api/customers/:id
 * @access  Private (Admin)
 */
export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found.');
  }

  const { name, email, city, address } = req.body;
  if (name) customer.name = name.trim();
  if (email !== undefined) customer.email = email.trim().toLowerCase();
  if (city) customer.city = city.trim();
  if (address !== undefined) customer.address = address.trim();

  await customer.save();

  res.json({
    success: true,
    message: 'Customer record updated.',
    customer,
  });
});
