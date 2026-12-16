import { fetchPixabayImages, PIXABAY_PRESETS } from '../services/pixabayService.js';

export const searchPixabay = async (req, res, next) => {
  try {
    const { q = 'flowers', preset = '', page = 1, perPage = 12 } = req.query;
    const data = await fetchPixabayImages({ query: q, preset, page, perPage });
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

export const getPixabayCategories = async (req, res, next) => {
  try {
    const keys = Object.keys(PIXABAY_PRESETS);
    const results = await Promise.all(
      keys.map(async (preset) => {
        const resData = await fetchPixabayImages({ preset, perPage: 6 });
        return {
          preset,
          label: preset.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          source: resData.source,
          images: resData.images,
        };
      })
    );
    res.json({ success: true, collections: results });
  } catch (err) {
    next(err);
  }
};
