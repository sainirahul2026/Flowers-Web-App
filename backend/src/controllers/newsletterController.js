import Newsletter from '../models/Newsletter.js';

export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    const normalized = (email || '').toLowerCase().trim();
    const existing = await Newsletter.findOne({ email: normalized });
    if (existing) {
      return res.json({ success: true, message: 'You are already part of the Bloom & Bliss journal.' });
    }
    await Newsletter.create({ email: normalized });
    res.status(201).json({
      success: true,
      message: 'Subscribed! Enjoy 15% off your first bouquet with code BLOOM15.',
    });
  } catch (err) {
    next(err);
  }
};
