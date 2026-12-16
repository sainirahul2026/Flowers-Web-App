import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Payment from '../models/Payment.js';
import { computeCartTotals, getOrCreateCart } from './cartController.js';

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BB-${datePart}-${rand}`;
};

export const createOrder = async (req, res, next) => {
  try {
    const {
      shippingAddress,
      deliveryDate,
      deliveryTimeSlot,
      giftMessage = '',
      paymentMethod = 'cod',
    } = req.body;

    const cart = await getOrCreateCart(req.user._id);
    const summary = await computeCartTotals(cart);

    if (!summary.items.length) {
      return res.status(400).json({ success: false, message: 'Your shopping bag is empty.' });
    }

    // Verify stock availability
    for (const item of summary.items) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${item.product.name} (${item.product.stock} left).`,
        });
      }
    }

    const orderItems = summary.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0]?.url || '',
      price: item.product.price,
      quantity: item.quantity,
      customization: item.customization || {},
    }));

    const isCod = paymentMethod === 'cod';
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      deliveryDate: new Date(deliveryDate),
      deliveryTimeSlot,
      giftMessage,
      subtotal: summary.subtotal,
      discount: summary.discount,
      deliveryFee: summary.deliveryFee,
      tax: summary.tax,
      totalAmount: summary.totalAmount,
      couponCode: summary.couponCode,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: isCod ? 'confirmed' : 'pending',
      statusHistory: [
        {
          status: isCod ? 'confirmed' : 'pending',
          note: isCod ? 'Order confirmed with Cash on Delivery' : 'Awaiting online payment verification',
        },
      ],
    });

    const payment = await Payment.create({
      order: order._id,
      user: req.user._id,
      gateway: paymentMethod,
      amount: summary.totalAmount,
      currency: 'INR',
      status: 'created',
    });

    order.payment = payment._id;
    await order.save();

    // Decrement stock & clear cart immediately for COD; for Razorpay, clear upon verification
    if (isCod) {
      await Promise.all(
        summary.items.map((item) =>
          Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } })
        )
      );
      if (summary.couponCode) {
        await Coupon.findOneAndUpdate({ code: summary.couponCode }, { $inc: { usedCount: 1 } });
      }
      cart.items = [];
      cart.couponCode = null;
      await cart.save();
    }

    res.status(201).json({
      success: true,
      message: isCod ? 'Order placed successfully!' : 'Order initialized for payment.',
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('payment', 'gateway status razorpayPaymentId verifiedAt');
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

export const getOrderDetails = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('payment');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order.' });
    }

    if (['out_for_delivery', 'delivered', 'cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Orders in "${order.orderStatus}" status cannot be cancelled.`,
      });
    }

    order.orderStatus = 'cancelled';
    order.cancellationReason = req.body.reason || 'Cancelled by customer';
    order.statusHistory.push({
      status: 'cancelled',
      note: order.cancellationReason,
    });
    await order.save();

    // Restore stock if order was already confirmed/crafting
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
      )
    );

    res.json({ success: true, message: 'Order cancelled.', order });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    order.orderStatus = orderStatus;
    if (orderStatus === 'delivered' && order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
    }
    order.statusHistory.push({
      status: orderStatus,
      note: note || `Order status updated to ${orderStatus}`,
    });
    await order.save();

    res.json({ success: true, message: 'Order status updated.', order });
  } catch (err) {
    next(err);
  }
};
