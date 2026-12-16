import express from 'express';
import { body } from 'express-validator';
import {
  cancelOrder,
  createOrder,
  getMyOrders,
  getOrderDetails,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authorizeAdmin, protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('shippingAddress.recipientName').trim().notEmpty().withMessage('Recipient name is required'),
    body('shippingAddress.phone').trim().notEmpty().withMessage('Phone is required'),
    body('shippingAddress.street').trim().notEmpty().withMessage('Street address is required'),
    body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
    body('shippingAddress.postalCode').trim().notEmpty().withMessage('Postal code is required'),
    body('deliveryDate').notEmpty().withMessage('Delivery date is required'),
    body('deliveryTimeSlot').notEmpty().withMessage('Delivery time slot is required'),
  ],
  handleValidation,
  createOrder
);

router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderDetails);
router.put('/:id/cancel', cancelOrder);
router.put(
  '/:id/status',
  authorizeAdmin,
  [
    body('orderStatus')
      .isIn(['pending', 'confirmed', 'crafting', 'out_for_delivery', 'delivered', 'cancelled'])
      .withMessage('Invalid order status'),
  ],
  handleValidation,
  updateOrderStatus
);

export default router;
