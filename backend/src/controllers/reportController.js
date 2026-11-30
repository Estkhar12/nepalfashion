import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Customer } from '../models/Customer.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

/**
 * @desc    Get Executive Dashboard KPIs, low stock alerts, and recent orders
 * @route   GET /api/reports/overview
 * @access  Private (Admin)
 */
export const getDashboardOverview = asyncHandler(async (req, res) => {
  const [kpiAgg, lowStockProducts, recentOrders, totalCustomers, totalProducts] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          totalDiscounts: { $sum: '$discountAmount' },
          avgOrderValue: { $avg: '$total' },
        },
      },
    ]),
    Product.find({ stock: { $lt: 10 }, isActive: true }).sort({ stock: 1 }).limit(10),
    Order.find().sort({ date: -1 }).limit(6),
    Customer.countDocuments(),
    Product.countDocuments({ isActive: true }),
  ]);

  const kpis = kpiAgg[0] || {
    totalRevenue: 0,
    totalOrders: 0,
    totalDiscounts: 0,
    avgOrderValue: 0,
  };

  // Last 7 days daily sales series
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const weeklySeries = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' }, date: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        sales: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    overview: {
      totalRevenue: Math.round(kpis.totalRevenue),
      totalOrders: kpis.totalOrders,
      avgOrderValue: Math.round(kpis.avgOrderValue || 0),
      totalDiscounts: Math.round(kpis.totalDiscounts),
      totalCustomers,
      totalProducts,
      lowStockProducts,
      recentOrders,
      weeklySeries: weeklySeries.map((entry) => ({
        date: entry._id,
        sales: entry.sales,
        orders: entry.orders,
      })),
    },
  });
});

/**
 * @desc    Get Weekly, Monthly, or Yearly Sales Reports + Category Breakdown
 * @route   GET /api/reports/sales?period=weekly|monthly|yearly
 * @access  Private (Admin)
 */
export const getSalesReport = asyncHandler(async (req, res) => {
  const period = req.query.period || 'monthly';

  let dateFormat = '%Y-%m';
  let startDate = new Date();

  if (period === 'weekly') {
    dateFormat = '%Y-%m-%d';
    startDate.setDate(startDate.getDate() - 7);
  } else if (period === 'yearly') {
    dateFormat = '%Y';
    startDate.setFullYear(startDate.getFullYear() - 5);
  } else {
    // monthly (past 12 months)
    dateFormat = '%Y-%m';
    startDate.setMonth(startDate.getMonth() - 12);
  }

  const [periodBreakdown, categoryBreakdown, totals] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' }, date: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$date' } },
          sales: { $sum: '$total' },
          grossSales: { $sum: '$subtotal' },
          discounts: { $sum: '$discountAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          itemsSold: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalGrossSales: { $sum: '$subtotal' },
          totalDiscounts: { $sum: '$discountAmount' },
          totalDeliveryCollected: { $sum: '$deliveryFee' },
          totalNetSales: { $sum: '$total' },
          orderCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  const totalCategoryRevenue = categoryBreakdown.reduce((sum, c) => sum + c.revenue, 0) || 1;

  res.json({
    success: true,
    period,
    summary: totals[0] || {
      totalGrossSales: 0,
      totalDiscounts: 0,
      totalDeliveryCollected: 0,
      totalNetSales: 0,
      orderCount: 0,
    },
    chartData: periodBreakdown.map((item) => ({
      label: item._id,
      sales: item.sales,
      grossSales: item.grossSales,
      discounts: item.discounts,
      orders: item.orders,
    })),
    categoryBreakdown: categoryBreakdown.map((cat) => ({
      category: cat._id,
      revenue: cat.revenue,
      itemsSold: cat.itemsSold,
      percentage: Math.round((cat.revenue / totalCategoryRevenue) * 100),
    })),
  });
});

/**
 * @desc    Export all orders as downloadable CSV spreadsheet
 * @route   GET /api/reports/export/csv
 * @access  Private (Admin)
 */
export const exportOrdersCsv = asyncHandler(async (req, res) => {
  const orders = await Order.find().sort({ date: -1 });

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const header = [
    'Invoice ID',
    'Date',
    'Customer Name',
    'Phone',
    'City',
    'Subtotal (Rs.)',
    'Discount (Rs.)',
    'Delivery (Rs.)',
    'Total (Rs.)',
    'Status',
    'Payment Method',
    'Payment Status',
  ].join(',');

  const rows = orders.map((o) =>
    [
      escapeCsv(o.orderNumber),
      escapeCsv(new Date(o.date).toISOString().slice(0, 10)),
      escapeCsv(o.customer.name),
      escapeCsv(o.customer.phone),
      escapeCsv(o.customer.city || 'Kathmandu'),
      o.subtotal,
      o.discountAmount || 0,
      o.deliveryFee || 0,
      o.total,
      escapeCsv(o.orderStatus),
      escapeCsv(o.paymentMethod),
      escapeCsv(o.paymentStatus),
    ].join(',')
  );

  const csvContent = [header, ...rows].join('\n');
  const filename = `Nepal_Fashion_KTM_Orders_${new Date().toISOString().slice(0, 10)}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csvContent);
});
