import Banner from '../models/Banner.js';

export const getBanners = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.placement) filter.placement = req.query.placement;
    const banners = await Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 });
    res.json({ success: true, banners });
  } catch (err) {
    next(err);
  }
};
