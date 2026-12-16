import express from 'express';
import {
  createBannerAdmin,
  createCouponAdmin,
  deleteBannerAdmin,
  deleteCouponAdmin,
  deleteReviewAdmin,
  getAllCustomersAdmin,
  getAllOrdersAdmin,
  getBannersAdmin,
  getCouponsAdmin,
  getCustomOrdersAdmin,
  getDashboardOverview,
  getReviewsAdmin,
  toggleCustomerStatus,
  toggleReviewApprovalAdmin,
  updateBannerAdmin,
  updateCouponAdmin,
  updateCustomOrderAdmin,
  uploadImageAdmin,
} from '../controllers/adminController.js';
import { authorizeAdmin, protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect, authorizeAdmin);

router.get('/overview', getDashboardOverview);
router.get('/orders', getAllOrdersAdmin);
router.get('/customers', getAllCustomersAdmin);
router.put('/customers/:id/toggle', toggleCustomerStatus);

router.get('/coupons', getCouponsAdmin);
router.post('/coupons', createCouponAdmin);
router.put('/coupons/:id', updateCouponAdmin);
router.delete('/coupons/:id', deleteCouponAdmin);

router.get('/reviews', getReviewsAdmin);
router.put('/reviews/:id/toggle', toggleReviewApprovalAdmin);
router.delete('/reviews/:id', deleteReviewAdmin);

router.get('/banners', getBannersAdmin);
router.post('/banners', createBannerAdmin);
router.put('/banners/:id', updateBannerAdmin);
router.delete('/banners/:id', deleteBannerAdmin);

router.get('/custom-orders', getCustomOrdersAdmin);
router.put('/custom-orders/:id', updateCustomOrderAdmin);

router.post('/upload', upload.single('image'), uploadImageAdmin);

export default router;
