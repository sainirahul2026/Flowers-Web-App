import express from 'express';
import { body } from 'express-validator';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { authorizeAdmin, optionalAuth, protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getCategories);
router.post(
  '/',
  protect,
  authorizeAdmin,
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  handleValidation,
  createCategory
);
router.put('/:id', protect, authorizeAdmin, updateCategory);
router.delete('/:id', protect, authorizeAdmin, deleteCategory);

export default router;
