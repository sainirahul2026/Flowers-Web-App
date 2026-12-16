import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';

export const computeCartTotals = async (cart) => {
  const populated = await cart.populate({
    path: 'items.product',
    select: 'name slug price compareAtPrice images stock isActive category',
    populate: { path: 'category', select: 'name slug' },
  });

  const validItems = populated.items.filter((item) => item.product && item.product.isActive);
  if (validItems.length !== populated.items.length) {
    populated.items = validItems;
    await populated.save();
  }

  const subtotal = validItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  let discount = 0;
  let appliedCoupon = null;

  if (populated.couponCode && subtotal > 0) {
    const coupon = await Coupon.findOne({
      code: populated.couponCode.toUpperCase(),
      isActive: true,
      expiresAt: { $gt: new Date() },
    });

    if (coupon && subtotal >= coupon.minOrderAmount && (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit)) {
      if (coupon.discountType === 'percentage') {
        discount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscountAmount) discount = Math.min(discount, coupon.maxDiscountAmount);
      } else {
        discount = Math.min(coupon.discountValue, subtotal);
      }
      appliedCoupon = {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      };
    } else {
      populated.couponCode = null;
      await populated.save();
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const deliveryFee = subtotal === 0 || discountedSubtotal >= 1999 ? 0 : 149;
  const tax = Math.round(discountedSubtotal * 0.05);
  const totalAmount = discountedSubtotal + deliveryFee + tax;

  return {
    items: validItems,
    couponCode: appliedCoupon?.code || null,
    appliedCoupon,
    subtotal,
    discount,
    deliveryFee,
    tax,
    totalAmount,
    itemCount: validItems.reduce((sum, i) => sum + i.quantity, 0),
  };
};

export const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

export const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const summary = await computeCartTotals(cart);
    res.json({ success: true, cart: summary });
  } catch (err) {
    next(err);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, customization = {} } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product is unavailable.' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} left in stock.` });
    }

    const cart = await getOrCreateCart(req.user._id);
    const customKey = JSON.stringify(customization || {});
    const existing = cart.items.find(
      (i) => i.product.toString() === productId && JSON.stringify(i.customization || {}) === customKey
    );

    if (existing) {
      const nextQty = existing.quantity + Number(quantity);
      if (nextQty > product.stock) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} available in stock.` });
      }
      existing.quantity = nextQty;
    } else {
      cart.items.push({ product: productId, quantity: Number(quantity), customization });
    }

    await cart.save();
    const summary = await computeCartTotals(cart);
    res.status(200).json({ success: true, message: 'Added to your floral bag.', cart: summary });
  } catch (err) {
    next(err);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { itemId, quantity } = req.body;
    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }

    const qty = Number(quantity);
    if (qty <= 0) {
      item.deleteOne();
    } else {
      const product = await Product.findById(item.product);
      if (product && qty > product.stock) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} available in stock.` });
      }
      item.quantity = qty;
    }

    await cart.save();
    const summary = await computeCartTotals(cart);
    res.json({ success: true, message: 'Cart updated.', cart: summary });
  } catch (err) {
    next(err);
  }
};

export const removeFromCart = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }
    item.deleteOne();
    await cart.save();
    const summary = await computeCartTotals(cart);
    res.json({ success: true, message: 'Item removed from cart.', cart: summary });
  } catch (err) {
    next(err);
  }
};

export const applyCouponToCart = async (req, res, next) => {
  try {
    const { code } = req.body;
    const cart = await getOrCreateCart(req.user._id);

    if (!code) {
      cart.couponCode = null;
      await cart.save();
      const summary = await computeCartTotals(cart);
      return res.json({ success: true, message: 'Coupon removed.', cart: summary });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code.' });
    }
    if (coupon.expiresAt <= new Date()) {
      return res.status(400).json({ success: false, message: 'This coupon has expired.' });
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached.' });
    }

    const tempSummary = await computeCartTotals(cart);
    if (tempSummary.subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
      });
    }

    cart.couponCode = coupon.code;
    await cart.save();
    const summary = await computeCartTotals(cart);
    res.json({ success: true, message: `Coupon ${coupon.code} applied!`, cart: summary });
  } catch (err) {
    next(err);
  }
};
