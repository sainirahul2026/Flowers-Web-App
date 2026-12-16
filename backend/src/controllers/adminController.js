import fs from 'fs';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Coupon from '../models/Coupon.js';
import Review from '../models/Review.js';
import Banner from '../models/Banner.js';
import CustomOrder from '../models/CustomOrder.js';
import cloudinary, { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

export const getDashboardOverview = async (req, res, next) => {
  try {
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      totalCategories,
      lowStockProducts,
      recentOrders,
      revenueStats,
      monthlyRevenue,
      statusBreakdown,
      pendingCustomOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Category.countDocuments(),
      Product.find({ stock: { $lte: 8 }, isActive: true }).select('name stock price category').limit(6),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(8),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, avgOrderValue: { $avg: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
      CustomOrder.countDocuments({ status: { $in: ['requested', 'quoted'] } }),
    ]);

    const totalRevenue = revenueStats[0]?.totalRevenue || 0;
    const avgOrderValue = Math.round(revenueStats[0]?.avgOrderValue || 0);

    res.json({
      success: true,
      overview: {
        totalRevenue,
        avgOrderValue,
        totalOrders,
        totalCustomers,
        totalProducts,
        totalCategories,
        pendingCustomOrders,
        lowStockProducts,
        recentOrders,
        monthlyRevenue,
        statusBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { orderStatus: status } : {};
    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .populate('payment', 'gateway status razorpayPaymentId')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

export const getAllCustomersAdmin = async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
    const orderStats = await Order.aggregate([
      { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$totalAmount' } } },
    ]);
    const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));

    const enriched = customers.map((c) => {
      const stats = statsMap.get(c._id.toString()) || { orderCount: 0, totalSpent: 0 };
      return {
        ...c.toSafeJSON(),
        orderCount: stats.orderCount,
        totalSpent: stats.totalSpent,
      };
    });

    res.json({ success: true, customers: enriched });
  } catch (err) {
    next(err);
  }
};

export const toggleCustomerStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: 'Customer status updated.', customer: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

// Coupons CRUD
export const getCouponsAdmin = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
};

export const createCouponAdmin = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, message: 'Coupon created.', coupon });
  } catch (err) {
    next(err);
  }
};

export const updateCouponAdmin = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });
    res.json({ success: true, message: 'Coupon updated.', coupon });
  } catch (err) {
    next(err);
  }
};

export const deleteCouponAdmin = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
};

// Reviews moderation
export const getReviewsAdmin = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name email')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};

export const toggleReviewApprovalAdmin = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    review.isApproved = !review.isApproved;
    await review.save();
    res.json({ success: true, message: 'Review status updated.', review });
  } catch (err) {
    next(err);
  }
};

export const deleteReviewAdmin = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

// Banners CRUD
export const getBannersAdmin = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ displayOrder: 1, createdAt: -1 });
    res.json({ success: true, banners });
  } catch (err) {
    next(err);
  }
};

export const createBannerAdmin = async (req, res, next) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, message: 'Banner created.', banner });
  } catch (err) {
    next(err);
  }
};

export const updateBannerAdmin = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found.' });
    res.json({ success: true, message: 'Banner updated.', banner });
  } catch (err) {
    next(err);
  }
};

export const deleteBannerAdmin = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found.' });
    res.json({ success: true, message: 'Banner deleted.' });
  } catch (err) {
    next(err);
  }
};

// Custom floral orders
export const getCustomOrdersAdmin = async (req, res, next) => {
  try {
    const customOrders = await CustomOrder.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, customOrders });
  } catch (err) {
    next(err);
  }
};

export const updateCustomOrderAdmin = async (req, res, next) => {
  try {
    const customOrder = await CustomOrder.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!customOrder) return res.status(404).json({ success: false, message: 'Custom order not found.' });
    res.json({ success: true, message: 'Custom floral order updated.', customOrder });
  } catch (err) {
    next(err);
  }
};

// Image Upload (Cloudinary when configured, local /uploads fallback otherwise)
export const uploadImageAdmin = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }

    if (isCloudinaryConfigured()) {
      configureCloudinary();
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'bloom-and-bliss',
        resource_type: 'image',
      });
      // Remove temporary local file after Cloudinary upload
      fs.unlink(req.file.path, () => {});
      return res.json({
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        storage: 'cloudinary',
      });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const localUrl = `${baseUrl}/uploads/${req.file.filename}`;
    res.json({
      success: true,
      url: localUrl,
      publicId: req.file.filename,
      storage: 'local',
    });
  } catch (err) {
    next(err);
  }
};
