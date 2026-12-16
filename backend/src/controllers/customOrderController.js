import CustomOrder from '../models/CustomOrder.js';

export const createCustomOrder = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      user: req.user?._id || null,
    };
    const customOrder = await CustomOrder.create(payload);
    res.status(201).json({
      success: true,
      message: 'Your bespoke floral request has been received by our atelier!',
      customOrder,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyCustomOrders = async (req, res, next) => {
  try {
    const customOrders = await CustomOrder.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, customOrders });
  } catch (err) {
    next(err);
  }
};
