import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Discount } from '../models/Discount.js';
import { Customer } from '../models/Customer.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { buildIdOrFieldFilter, evaluateCouponDiscount } from '../utils/helpers.js';

/**
 * Generates a unique order number in the format NFKTM-YYYY-XXXX.
 */
const generateOrderNumber = async () => {
  const year = new Date().getFullYear();
  let orderNumber;
  let exists = true;

  while (exists) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    orderNumber = `NFKTM-${year}-${rand}`;
    exists = Boolean(await Order.exists({ orderNumber }));
  }
  return orderNumber;
};

/**
 * @desc    Create a new order (storefront checkout or admin manual booking)
 * @route   POST /api/orders
 * @access  Public (storefront) / Admin (manual order)
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { customer, items, discountCode, manualDiscountAmount, paymentMethod, paymentStatus, notes } = req.body;

  if (!customer?.name || !customer?.phone || !customer?.address) {
    res.status(400);
    throw new Error('Customer name, phone, and delivery address are required.');
  }
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('At least one order item is required.');
  }

  const settings = (await StoreSettings.findOne({ key: 'default' })) || {
    standardDeliveryFee: 150,
    freeDeliveryThreshold: 5000,
    isVatEnabled: false,
    vatRate: 13,
  };

  // Resolve products from DB to ensure authoritative price and stock check
  const resolvedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const lookupKey = item.productId || item.id || item.slug;
    const product = lookupKey
      ? await Product.findOne(buildIdOrFieldFilter(lookupKey, 'slug'))
      : null;

    const quantity = Math.max(1, Number(item.quantity) || 1);
    const unitPrice = product ? product.price : Number(item.price) || 0;

    if (product && product.stock < quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for "${product.name}". Only ${product.stock} remaining.`);
    }

    subtotal += unitPrice * quantity;

    resolvedItems.push({
      productId: product?._id,
      slug: product?.slug || item.slug || item.id || 'custom-item',
      name: product?.name || item.name,
      subtitle: product?.subtitle || item.subtitle || '',
      price: unitPrice,
      quantity,
      selectedSize: item.selectedSize || 'Free Size',
      selectedColor: item.selectedColor || '#D81B60',
    });
  }

  // Evaluate coupon or manual discount
  let appliedDiscountCode = '';
  let discountAmount = 0;
  let couponDoc = null;

  if (discountCode && discountCode.trim() && discountCode.trim().toUpperCase() !== 'MANUAL') {
    couponDoc = await Discount.findOne({ code: discountCode.trim().toUpperCase() });
    const evalResult = evaluateCouponDiscount(couponDoc, subtotal);
    if (!evalResult.valid) {
      res.status(400);
      throw new Error(evalResult.message);
    }
    appliedDiscountCode = couponDoc.code;
    discountAmount = evalResult.discountAmount;
  } else if (manualDiscountAmount && Number(manualDiscountAmount) > 0) {
    appliedDiscountCode = 'MANUAL';
    discountAmount = Math.min(Number(manualDiscountAmount), subtotal);
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryFee =
    discountedSubtotal >= settings.freeDeliveryThreshold ? 0 : settings.standardDeliveryFee;

  const vatAmount = settings.isVatEnabled
    ? Math.round((discountedSubtotal * settings.vatRate) / 100)
    : 0;

  const total = discountedSubtotal + deliveryFee + vatAmount;
  const orderNumber = await generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    date: new Date(),
    customer: {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email ? customer.email.trim().toLowerCase() : '',
      address: customer.address.trim(),
      city: customer.city || 'Kathmandu',
    },
    items: resolvedItems,
    subtotal,
    discountCode: appliedDiscountCode,
    discountAmount,
    deliveryFee,
    vatAmount,
    total,
    paymentMethod: paymentMethod || 'Cash On Delivery',
    paymentStatus: paymentStatus || (paymentMethod === 'Cash On Delivery' || !paymentMethod ? 'Pending' : 'Paid'),
    orderStatus: 'Pending',
    notes: notes || '',
  });

  // Decrement stock for matched products
  for (const line of resolvedItems) {
    if (line.productId) {
      await Product.findByIdAndUpdate(line.productId, { $inc: { stock: -line.quantity } });
    }
  }

  // Increment coupon usage count
  if (couponDoc) {
    couponDoc.usedCount += 1;
    await couponDoc.save();
  }

  // Upsert Customer CRM profile
  let customerDoc = await Customer.findOne({ phone: customer.phone.trim() });
  if (customerDoc) {
    customerDoc.name = customer.name.trim();
    if (customer.email) customerDoc.email = customer.email.trim().toLowerCase();
    if (customer.city) customerDoc.city = customer.city;
    if (customer.address) customerDoc.address = customer.address.trim();
    customerDoc.totalOrders += 1;
    customerDoc.totalSpent += total;
    customerDoc.lastOrderDate = new Date();
    await customerDoc.save();
  } else {
    await Customer.create({
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email ? customer.email.trim().toLowerCase() : '',
      city: customer.city || 'Kathmandu',
      address: customer.address.trim(),
      totalOrders: 1,
      totalSpent: total,
      lastOrderDate: new Date(),
    });
  }

  res.status(201).json({
    success: true,
    message: `Order ${order.orderNumber} placed successfully.`,
    order,
  });
});

/**
 * @desc    Get all orders with search, status, payment, and pagination filters
 * @route   GET /api/orders
 * @access  Private (Admin)
 */
export const getOrders = asyncHandler(async (req, res) => {
  const { search, status, paymentMethod, page = 1, limit = 50 } = req.query;
  const filter = {};

  if (status && status !== 'ALL') {
    filter.orderStatus = status;
  }

  if (paymentMethod && paymentMethod !== 'ALL') {
    filter.paymentMethod = new RegExp(paymentMethod, 'i');
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'customer.name': regex },
      { 'customer.phone': regex },
      { 'customer.city': regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ date: -1 }).skip(skip).limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: orders.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    orders,
  });
});

/**
 * @desc    Get single order by Mongo ID or orderNumber
 * @route   GET /api/orders/:id
 * @access  Private (Admin)
 */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne(buildIdOrFieldFilter(req.params.id, 'orderNumber'));

  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  res.json({
    success: true,
    order,
  });
});

/**
 * @desc    Get formatted Nepal Tax Invoice payload for an order
 * @route   GET /api/orders/:id/invoice
 * @access  Private (Admin)
 */
export const getOrderInvoice = asyncHandler(async (req, res) => {
  const [order, settings] = await Promise.all([
    Order.findOne(buildIdOrFieldFilter(req.params.id, 'orderNumber')),
    StoreSettings.findOne({ key: 'default' }),
  ]);

  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  const store = settings || {
    storeName: 'Nepal Fashion KTM',
    panNumber: '618920145',
    phone: '+977 9808997824',
    email: 'info@nepalfashionktm.com',
    address: 'New Road & Lazimpat, Kathmandu, Nepal',
    currencySymbol: 'Rs.',
    vatRate: 13,
    isVatEnabled: false,
  };

  res.json({
    success: true,
    invoice: {
      invoiceNumber: order.orderNumber,
      issuedAt: order.date,
      seller: {
        storeName: store.storeName,
        panNumber: store.panNumber,
        address: store.address,
        phone: store.phone,
        email: store.email,
      },
      buyer: order.customer,
      items: order.items.map((item, idx) => ({
        sn: idx + 1,
        name: item.name,
        subtitle: item.subtitle,
        selectedSize: item.selectedSize,
        quantity: item.quantity,
        unitRate: item.price,
        lineTotal: item.price * item.quantity,
      })),
      summary: {
        currency: store.currencySymbol,
        subtotal: order.subtotal,
        discountCode: order.discountCode,
        discountAmount: order.discountAmount,
        deliveryFee: order.deliveryFee,
        vatRate: store.vatRate,
        vatEnabled: store.isVatEnabled,
        vatAmount: order.vatAmount,
        grandTotal: order.total,
      },
      payment: {
        method: order.paymentMethod,
        status: order.paymentStatus,
      },
      orderStatus: order.orderStatus,
    },
  });
});

/**
 * @desc    Update order fulfillment status and/or payment status
 * @route   PATCH /api/orders/:id/status
 * @access  Private (Admin)
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const order = await Order.findOne(buildIdOrFieldFilter(req.params.id, 'orderNumber'));

  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  await order.save();

  res.json({
    success: true,
    message: `Order ${order.orderNumber} updated.`,
    order,
  });
});

/**
 * @desc    Delete an order record
 * @route   DELETE /api/orders/:id
 * @access  Private (Admin)
 */
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne(buildIdOrFieldFilter(req.params.id, 'orderNumber'));

  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  await order.deleteOne();

  res.json({
    success: true,
    message: `Order ${order.orderNumber} deleted.`,
  });
});
