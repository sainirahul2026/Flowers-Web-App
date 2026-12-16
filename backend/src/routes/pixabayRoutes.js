import express from 'express';
import { getPixabayCategories, searchPixabay } from '../controllers/pixabayController.js';

const router = express.Router();

router.get('/search', searchPixabay);
router.get('/categories', getPixabayCategories);

export default router;
