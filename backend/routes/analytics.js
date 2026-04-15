const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Book = require('../models/Book');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/analytics/overview
router.get('/overview', protect, adminOnly, async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalBooks, totalUsers, allOrders,
      thisMonthOrders, lastMonthOrders,
      recentOrders,
    ] = await Promise.all([
      Book.countDocuments(),
      User.countDocuments(),
      Order.find({ orderStatus: { $ne: 'cancelled' } }),
      Order.find({ createdAt: { $gte: startOfMonth }, orderStatus: { $ne: 'cancelled' } }),
      Order.find({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }, orderStatus: { $ne: 'cancelled' } }),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    ]);

    const totalRevenue = allOrders.reduce((s, o) => s + o.total, 0);
    const thisMonthRevenue = thisMonthOrders.reduce((s, o) => s + o.total, 0);
    const lastMonthRevenue = lastMonthOrders.reduce((s, o) => s + o.total, 0);
    const revenueGrowth = lastMonthRevenue > 0
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
      : 100;

    // Revenue by day for last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const revenueByDay = await Order.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo }, orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top selling genres
    const genreStats = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'books',
          localField: 'items.book',
          foreignField: '_id',
          as: 'bookData',
        },
      },
      { $unwind: '$bookData' },
      {
        $group: {
          _id: '$bookData.genre',
          count: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);

    // Order status breakdown
    const statusBreakdown = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalBooks,
        totalUsers,
        totalOrders: allOrders.length,
        totalRevenue,
        thisMonthRevenue,
        lastMonthRevenue,
        revenueGrowth,
        thisMonthOrders: thisMonthOrders.length,
      },
      revenueByDay,
      genreStats,
      statusBreakdown,
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
