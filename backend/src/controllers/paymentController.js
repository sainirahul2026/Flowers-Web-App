import crypto from 'crypto';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Cart from '../models/Cart.js';
import { getRazorpayClient, isRazorpayConfigured } from '../config/razorpay.js';

export const getPaymentConfig = async (req, res) => {
  res.json({
    success: true,
    razorpayConfigured: isRazorpayConfigured(),
    keyId: isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : null,
    supportedMethods: ['cod', ...(isRazorpayConfigured() ? ['razorpay'] : [])],
  });
};

export const createRazorpayOrder = async (req, res, next) => {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        configured: false,
        message:
          'Razorpay payment gateway is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env, or select Cash on Delivery.',
      });
    }

    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid.' });
    }

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(order.totalAmount * 100), // paise
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId: order._id.toString(),
        userId: req.user._id.toString(),
      },
    });

    await Payment.findOneAndUpdate(
      { order: order._id },
      {
        razorpayOrderId: rzpOrder.id,
        status: 'created',
        amount: order.totalAmount,
      },
      { upsert: true }
    );

    res.json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrder: rzpOrder,
      orderNumber: order.orderNumber,
    });
  } catch (err) {
    next(err);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay credentials are not configured on the server.',
      });
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Incomplete Razorpay payment payload.' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(razorpay_signature, 'utf8');
    const expBuffer = Buffer.from(expectedSignature, 'utf8');
    const isValid =
      sigBuffer.length === expBuffer.length && crypto.timingSafeEqual(sigBuffer, expBuffer);

    if (!isValid) {
      await Payment.findOneAndUpdate(
        { order: order._id },
        { status: 'failed', razorpayPaymentId: razorpay_payment_id }
      );
      order.paymentStatus = 'failed';
      await order.save();
      return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
    }

    await Payment.findOneAndUpdate(
      { order: order._id },
      {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'captured',
        verifiedAt: new Date(),
      }
    );

    if (order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.orderStatus = 'confirmed';
      order.statusHistory.push({
        status: 'confirmed',
        note: `Razorpay payment verified (${razorpay_payment_id})`,
      });
      await order.save();

      await Promise.all(
        order.items.map((item) =>
          Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
        )
      );

      if (order.couponCode) {
        await Coupon.findOneAndUpdate({ code: order.couponCode }, { $inc: { usedCount: 1 } });
      }

      await Cart.findOneAndUpdate(
        { user: req.user._id },
        { items: [], couponCode: null }
      );
    }

    res.json({
      success: true,
      message: 'Payment verified and order confirmed!',
      order,
    });
  } catch (err) {
    next(err);
  }
};
