import mongoose from 'mongoose';

/**
 * Validates a Discount document against an order subtotal and current date,
 * then computes the rupee discount amount.
 */
export const evaluateCouponDiscount = (discount, subtotal) => {
  if (!discount || !discount.isActive) {
    return { valid: false, discountAmount: 0, message: 'Invalid or inactive coupon code.' };
  }

  const now = new Date();
  if (discount.startDate && now < new Date(discount.startDate)) {
    return { valid: false, discountAmount: 0, message: 'This coupon campaign has not started yet.' };
  }
  if (discount.endDate && now > new Date(discount.endDate)) {
    return { valid: false, discountAmount: 0, message: 'This coupon code has expired.' };
  }

  if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
    return { valid: false, discountAmount: 0, message: 'Coupon usage limit has been reached.' };
  }

  if (subtotal < discount.minOrder) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Coupon requires a minimum order of Rs. ${discount.minOrder.toLocaleString()}.`,
    };
  }

  let discountAmount = 0;
  if (discount.type === 'percentage') {
    discountAmount = Math.round((subtotal * discount.value) / 100);
    if (discount.maxDiscount > 0 && discountAmount > discount.maxDiscount) {
      discountAmount = discount.maxDiscount;
    }
  } else {
    discountAmount = Math.min(discount.value, subtotal);
  }

  return {
    valid: true,
    discountAmount,
    message: `Coupon "${discount.code}" applied! You saved Rs. ${discountAmount.toLocaleString()}.`,
  };
};

/**
 * Helper to build a Mongoose query filter matching either ObjectId or a fallback string field (like slug or orderNumber).
 */
export const buildIdOrFieldFilter = (paramValue, fallbackField) => {
  if (mongoose.Types.ObjectId.isValid(paramValue)) {
    return { $or: [{ _id: paramValue }, { [fallbackField]: paramValue }] };
  }
  return { [fallbackField]: paramValue };
};
