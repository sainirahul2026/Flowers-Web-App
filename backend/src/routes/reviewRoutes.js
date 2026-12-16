import express from 'express';
import { body } from 'express-validator';
import { createReview, getFeaturedReviews } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.get('/featured', getFeaturedReviews);
router.post(
  '/',
  protect,
  [
    body('productId').notEmpty().withMessage('Product ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().isLength({ min: 4 }).withMessage('Please write at least 4 characters'),
  ],
  handleValidation,
  createReview
);

export default router;
