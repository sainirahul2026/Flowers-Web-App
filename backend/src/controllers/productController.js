import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { slugify } from '../utils/slugify.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      occasion,
      sort = 'featured',
      bestSeller,
      trending,
      featured,
      customizable,
      page = 1,
      limit = 24,
      includeInactive,
    } = req.query;

    const filter = {};
    if (!(includeInactive === 'true' && req.user?.role === 'admin')) {
      filter.isActive = true;
    }

    if (category) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.json({ success: true, products: [], total: 0, page: 1, pages: 0 });
        }
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (occasion) filter.occasions = { $in: [new RegExp(occasion, 'i')] };
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (trending === 'true') filter.isTrending = true;
    if (featured === 'true') filter.isFeatured = true;
    if (customizable === 'true') filter.isCustomizable = true;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { description: regex },
        { occasions: regex },
        { flowerTypes: regex },
      ];
    }

    const sortMap = {
      featured: { isFeatured: -1, isBestSeller: -1, createdAt: -1 },
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { ratingAverage: -1, ratingCount: -1 },
      bestseller: { isBestSeller: -1, ratingCount: -1 },
    };

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 24, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortMap[sort] || sortMap.featured)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
};

export const getProductDetails = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const product = await Product.findOne(query).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Floral creation not found.' });
    }

    const [reviews, related] = await Promise.all([
      Review.find({ product: product._id, isApproved: true })
        .populate('user', 'name')
        .sort({ createdAt: -1 })
        .limit(20),
      Product.find({
        category: product.category?._id,
        _id: { $ne: product._id },
        isActive: true,
      })
        .populate('category', 'name slug')
        .limit(4),
    ]);

    res.json({ success: true, product, reviews, related });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.slug && data.name) {
      data.slug = `${slugify(data.name)}-${Date.now().toString().slice(-4)}`;
    }
    if (!data.sku) {
      data.sku = `BB-${Date.now().toString().slice(-6)}`;
    }
    const product = await Product.create(data);
    const populated = await product.populate('category', 'name slug');
    res.status(201).json({ success: true, message: 'Product created.', product: populated });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product updated.', product });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};
