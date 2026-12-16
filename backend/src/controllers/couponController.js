import Coupon from '../models/Coupon.js';

export const getPublicCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      expiresAt: { $gt: new Date() },
    })
      .select('code description discountType discountValue minOrderAmount maxDiscountAmount expiresAt')
      .sort({ discountValue: -1 })
      .limit(6);
    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
};

export const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body;
    const coupon = await Coupon.findOne({ code: (code || '').toUpperCase().trim(), isActive: true });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found.' });
    }
    if (coupon.expiresAt <= new Date()) {
      return res.status(400).json({ success: false, message: 'Coupon has expired.' });
    }
    if (Number(subtotal) < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order ₹${coupon.minOrderAmount} required.`,
      });
    }
    res.json({ success: true, coupon });
  } catch (err) {
    next(err);
  }
};
