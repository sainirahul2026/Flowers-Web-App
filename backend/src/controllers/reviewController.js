import Review from '../models/Review.js';
import Product from '../models/Product.js';

const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingAverage: Number(stats[0].avgRating.toFixed(1)),
      ratingCount: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, { ratingAverage: 4.8, ratingCount: 0 });
  }
};

export const getFeaturedReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ isApproved: true, rating: { $gte: 4 } })
      .populate('user', 'name')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .limit(8);
    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { productId, rating, title, comment } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const existing = await Review.findOne({ product: productId, user: req.user._id });
    if (existing) {
      existing.rating = rating;
      existing.title = title || '';
      existing.comment = comment;
      await existing.save();
      await recalculateProductRating(product._id);
      const populated = await existing.populate('user', 'name');
      return res.json({ success: true, message: 'Your review was updated.', review: populated });
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating,
      title: title || '',
      comment,
    });

    await recalculateProductRating(product._id);
    const populated = await review.populate('user', 'name');
    res.status(201).json({ success: true, message: 'Thank you for your review!', review: populated });
  } catch (err) {
    next(err);
  }
};
