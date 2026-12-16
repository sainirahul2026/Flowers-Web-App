import express from 'express';
import { body } from 'express-validator';
import {
  createProduct,
  deleteProduct,
  getProductDetails,
  getProducts,
  updateProduct,
} from '../controllers/productController.js';
import { authorizeAdmin, optionalAuth, protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getProducts);
router.get('/:idOrSlug', getProductDetails);

router.post(
  '/',
  protect,
  authorizeAdmin,
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
  ],
  handleValidation,
  createProduct
);

router.put('/:id', protect, authorizeAdmin, updateProduct);
router.delete('/:id', protect, authorizeAdmin, deleteProduct);

export default router;
