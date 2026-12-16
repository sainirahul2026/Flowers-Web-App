import axios from 'axios';

const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes
const cache = new Map();

export const PIXABAY_PRESETS = {
  flowers: 'fresh luxury flowers pastel bouquet',
  roses: 'pink cream garden roses bouquet',
  bouquets: 'luxury floral bouquet arrangement',
  wedding_garlands: 'wedding flower garland floral arch',
  floral_decorations: 'luxury floral table decoration flowers',
};

const CURATED_FALLBACKS = {
  flowers: [
    {
      id: 'fallback-flower-1',
      url: '/images/fresh-flowers.jpg',
      previewUrl: '/images/fresh-flowers.jpg',
      alt: 'Freshly cut Dutch tulips, ranunculus, and white hydrangeas',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
    {
      id: 'fallback-flower-2',
      url: '/images/hero-floral.jpg',
      previewUrl: '/images/hero-floral.jpg',
      alt: 'Blush garden roses, peonies, and eucalyptus on marble',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
  ],
  roses: [
    {
      id: 'fallback-rose-1',
      url: '/images/bouquet-roses.jpg',
      previewUrl: '/images/bouquet-roses.jpg',
      alt: 'Blush pink and ivory David Austin roses wrapped in linen',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
    {
      id: 'fallback-rose-2',
      url: '/images/hero-floral.jpg',
      previewUrl: '/images/hero-floral.jpg',
      alt: 'Blush garden roses, peonies, and eucalyptus on marble',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
  ],
  bouquets: [
    {
      id: 'fallback-bouquet-1',
      url: '/images/bouquet-roses.jpg',
      previewUrl: '/images/bouquet-roses.jpg',
      alt: 'Hand-tied blush rose bouquet with rose gold ribbon',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
    {
      id: 'fallback-bouquet-2',
      url: '/images/fresh-flowers.jpg',
      previewUrl: '/images/fresh-flowers.jpg',
      alt: 'Seasonal floral arrangement in ceramic vessel',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
  ],
  wedding_garlands: [
    {
      id: 'fallback-varmala-1',
      url: '/images/wedding-varmala.jpg',
      previewUrl: '/images/wedding-varmala.jpg',
      alt: 'Fresh ivory mogra jasmine and blush rose wedding varmala',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
    {
      id: 'fallback-bridal-1',
      url: '/images/bridal-jewellery.jpg',
      previewUrl: '/images/bridal-jewellery.jpg',
      alt: 'Delicate bridal floral jewellery with baby breath and pearls',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
  ],
  floral_decorations: [
    {
      id: 'fallback-decor-1',
      url: '/images/festival-decor.jpg',
      previewUrl: '/images/festival-decor.jpg',
      alt: 'Festive floral entryway with marigold, jasmine, and lotus blooms',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
    {
      id: 'fallback-decor-2',
      url: '/images/fresh-flowers.jpg',
      previewUrl: '/images/fresh-flowers.jpg',
      alt: 'Dutch tulips and white hydrangeas in ceramic centerpiece',
      photographer: 'Bloom & Bliss Atelier',
      source: 'curated',
    },
  ],
};

const ALL_FALLBACKS = Object.values(CURATED_FALLBACKS).flat();

const getFallbackImages = (presetOrQuery, perPage = 8) => {
  const key = (presetOrQuery || '').toLowerCase();
  let pool = ALL_FALLBACKS;
  if (key.includes('rose')) pool = [...CURATED_FALLBACKS.roses, ...ALL_FALLBACKS];
  else if (key.includes('varmala') || key.includes('garland') || key.includes('wedding') || key.includes('bridal')) {
    pool = [...CURATED_FALLBACKS.wedding_garlands, ...ALL_FALLBACKS];
  } else if (key.includes('decor') || key.includes('festival')) {
    pool = [...CURATED_FALLBACKS.floral_decorations, ...ALL_FALLBACKS];
  } else if (key.includes('bouquet')) {
    pool = [...CURATED_FALLBACKS.bouquets, ...ALL_FALLBACKS];
  }

  const seen = new Set();
  const unique = pool.filter((item) => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });

  return unique.slice(0, perPage);
};

export const isPixabayConfigured = () => {
  const key = process.env.PIXABAY_API_KEY;
  return Boolean(key && !key.startsWith('your_') && key.trim().length > 8);
};

export const fetchPixabayImages = async ({ query = 'flowers', preset = '', page = 1, perPage = 12 } = {}) => {
  const resolvedQuery = preset && PIXABAY_PRESETS[preset] ? PIXABAY_PRESETS[preset] : query;
  const safePerPage = Math.min(Math.max(Number(perPage) || 12, 3), 30);
  const safePage = Math.max(Number(page) || 1, 1);
  const cacheKey = `${resolvedQuery}::${safePage}::${safePerPage}`;

  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  if (!isPixabayConfigured()) {
    const fallback = {
      source: 'curated-fallback',
      configured: false,
      query: resolvedQuery,
      total: ALL_FALLBACKS.length,
      images: getFallbackImages(preset || resolvedQuery, safePerPage),
    };
    return fallback;
  }

  try {
    const response = await axios.get('https://pixabay.com/api/', {
      params: {
        key: process.env.PIXABAY_API_KEY,
        q: resolvedQuery,
        image_type: 'photo',
        category: 'nature',
        safesearch: 'true',
        orientation: 'all',
        page: safePage,
        per_page: safePerPage,
      },
      timeout: 7000,
    });

    const hits = Array.isArray(response.data?.hits) ? response.data.hits : [];
    const images =
      hits.length > 0
        ? hits.map((hit) => ({
            id: `pixabay-${hit.id}`,
            url: hit.largeImageURL || hit.webformatURL,
            previewUrl: hit.webformatURL || hit.previewURL,
            alt: hit.tags || resolvedQuery,
            photographer: hit.user || 'Pixabay Artist',
            source: 'pixabay',
            width: hit.imageWidth,
            height: hit.imageHeight,
          }))
        : getFallbackImages(preset || resolvedQuery, safePerPage);

    const payload = {
      source: hits.length > 0 ? 'pixabay' : 'curated-fallback',
      configured: true,
      query: resolvedQuery,
      total: response.data?.totalHits || images.length,
      images,
    };

    cache.set(cacheKey, { timestamp: Date.now(), data: payload });
    return payload;
  } catch (err) {
    console.warn('Pixabay API request failed, using fallback images:', err.message);
    return {
      source: 'curated-fallback',
      configured: true,
      error: 'Unable to reach Pixabay right now; showing curated boutique imagery.',
      query: resolvedQuery,
      total: ALL_FALLBACKS.length,
      images: getFallbackImages(preset || resolvedQuery, safePerPage),
    };
  }
};
