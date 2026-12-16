import express from 'express';
import { body } from 'express-validator';
import { createCustomOrder, getMyCustomOrders } from '../controllers/customOrderController.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  [
    body('customerName').trim().notEmpty().withMessage('Name is required'),
    body('customerEmail').isEmail().withMessage('Valid email is required'),
    body('customerPhone').trim().notEmpty().withMessage('Phone number is required'),
    body('eventDate').notEmpty().withMessage('Event or delivery date is required'),
  ],
  handleValidation,
  createCustomOrder
);

router.get('/my-requests', protect, getMyCustomOrders);

export default router;
