import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
};

export const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await getOrCreateWishlist(req.user._id);
    await wishlist.populate({
      path: 'products',
      populate: { path: 'category', select: 'name slug' },
    });
    const activeProducts = wishlist.products.filter((p) => p && p.isActive);
    res.json({ success: true, products: activeProducts });
  } catch (err) {
    next(err);
  }
};

export const addWishlistItem = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    if (!wishlist.products.some((id) => id.toString() === productId)) {
      wishlist.products.push(productId);
      await wishlist.save();
    }
    await wishlist.populate({
      path: 'products',
      populate: { path: 'category', select: 'name slug' },
    });

    res.json({ success: true, message: 'Saved to your wishlist.', products: wishlist.products });
  } catch (err) {
    next(err);
  }
};

export const removeWishlistItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const wishlist = await getOrCreateWishlist(req.user._id);
    wishlist.products = wishlist.products.filter((id) => id.toString() !== productId);
    await wishlist.save();
    await wishlist.populate({
      path: 'products',
      populate: { path: 'category', select: 'name slug' },
    });

    res.json({ success: true, message: 'Removed from wishlist.', products: wishlist.products });
  } catch (err) {
    next(err);
  }
};
