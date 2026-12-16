import express from 'express';
import { getPublicCoupons, validateCoupon } from '../controllers/couponController.js';

const router = express.Router();

router.get('/public', getPublicCoupons);
router.post('/validate', validateCoupon);

export default router;
