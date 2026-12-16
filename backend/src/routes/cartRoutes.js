import express from 'express';
import { body } from 'express-validator';
import {
  addToCart,
  applyCouponToCart,
  getCart,
  removeFromCart,
  updateCartItem,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);
router.get('/', getCart);
router.post(
  '/add',
  [
    body('productId').notEmpty().withMessage('Product ID is required'),
    body('quantity').optional().isInt({ min: 1, max: 50 }).withMessage('Quantity must be 1-50'),
  ],
  handleValidation,
  addToCart
);
router.put('/update', updateCartItem);
router.post('/coupon', applyCouponToCart);
router.delete('/remove/:itemId', removeFromCart);

export default router;
