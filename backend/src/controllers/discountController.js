import { Discount } from '../models/Discount.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { evaluateCouponDiscount } from '../utils/helpers.js';

/**
 * @desc    Get all discount coupons
 * @route   GET /api/discounts
 * @access  Private (Admin)
 */
export const getDiscounts = asyncHandler(async (req, res) => {
  const discounts = await Discount.find().sort({ createdAt: -1 });
  res.json({
    success: true,
    count: discounts.length,
    discounts,
  });
});

/**
 * @desc    Validate a promo coupon code against cart subtotal
 * @route   POST /api/discounts/validate
 * @access  Public
 */
export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;

  if (!code || subtotal === undefined) {
    res.status(400);
    throw new Error('Coupon code and subtotal are required.');
  }

  const discount = await Discount.findOne({ code: code.trim().toUpperCase() });
  const result = evaluateCouponDiscount(discount, Number(subtotal));

  if (!result.valid) {
    res.status(400);
    throw new Error(result.message);
  }

  res.json({
    success: true,
    coupon: {
      code: discount.code,
      title: discount.title,
      type: discount.type,
      value: discount.value,
      discountAmount: result.discountAmount,
    },
    message: result.message,
  });
});

/**
 * @desc    Create a new discount coupon
 * @route   POST /api/discounts
 * @access  Private (Admin)
 */
export const createDiscount = asyncHandler(async (req, res) => {
  const { code, title, type, value, minOrder, maxDiscount, startDate, endDate, usageLimit } = req.body;

  if (!code || !title || !value || !endDate) {
    res.status(400);
    throw new Error('Coupon code, title, value, and endDate are required.');
  }

  const discount = await Discount.create({
    code: code.trim().toUpperCase(),
    title: title.trim(),
    type: type || 'percentage',
    value: Number(value),
    minOrder: Number(minOrder) || 0,
    maxDiscount: Number(maxDiscount) || 0,
    startDate: startDate || new Date(),
    endDate,
    usageLimit: Number(usageLimit) || 500,
    isActive: true,
  });

  res.status(201).json({
    success: true,
    message: `Coupon "${discount.code}" created successfully.`,
    discount,
  });
});

/**
 * @desc    Toggle coupon active/disabled state
 * @route   PATCH /api/discounts/:id/toggle
 * @access  Private (Admin)
 */
export const toggleDiscount = asyncHandler(async (req, res) => {
  const discount = await Discount.findById(req.params.id);

  if (!discount) {
    res.status(404);
    throw new Error('Discount coupon not found.');
  }

  discount.isActive = !discount.isActive;
  await discount.save();

  res.json({
    success: true,
    message: `Coupon "${discount.code}" is now ${discount.isActive ? 'active' : 'disabled'}.`,
    discount,
  });
});

/**
 * @desc    Delete a discount coupon
 * @route   DELETE /api/discounts/:id
 * @access  Private (Admin)
 */
export const deleteDiscount = asyncHandler(async (req, res) => {
  const discount = await Discount.findById(req.params.id);

  if (!discount) {
    res.status(404);
    throw new Error('Discount coupon not found.');
  }

  await discount.deleteOne();

  res.json({
    success: true,
    message: `Coupon "${discount.code}" removed.`,
  });
});
