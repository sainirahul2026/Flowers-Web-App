import express from 'express';
import { body } from 'express-validator';
import { subscribeNewsletter } from '../controllers/newsletterController.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/subscribe',
  [body('email').isEmail().withMessage('Please enter a valid email address')],
  handleValidation,
  subscribeNewsletter
);

export default router;
