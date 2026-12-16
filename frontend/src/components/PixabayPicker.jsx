import React, { useEffect, useState } from 'react';
import { Search, Image as ImageIcon, Check } from 'lucide-react';
import api from '../api/client';
import LoadingPetal from './LoadingPetal';

const PRESETS = [
  { key: 'flowers', label: 'Fresh Flowers' },
  { key: 'roses', label: 'Roses' },
  { key: 'bouquets', label: 'Bouquets' },
  { key: 'wedding_garlands', label: 'Wedding Garlands' },
  { key: 'floral_decorations', label: 'Floral Decor' },
];

const PixabayPicker = ({ onSelect, selectedUrl = '' }) => {
  const [query, setQuery] = useState('');
  const [preset, setPreset] = useState('bouquets');
  const [images, setImages] = useState([]);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchImages = async ({ q = '', p = '' }) => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/pixabay/search', {
        params: { q: q || 'flowers', preset: p, perPage: 8 },
      });
      setImages(data.images || []);
      setSource(data.source || 'curated-fallback');
      if (data.error) setError(data.error);
    } catch {
      setError('Unable to fetch Pixabay gallery right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages({ p: preset });
  }, [preset]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setPreset('');
    fetchImages({ q: query.trim() });
  };

  return (
    <div className="rounded-2xl border border-beige-200 bg-cream-100 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-espresso-900">
          <ImageIcon className="w-4 h-4 text-rosegold-500" />
          Pixabay Floral Studio Search
        </div>
        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-beige-100 text-espresso-600">
          Source: {source === 'pixabay' ? 'Live Pixabay API' : 'Curated Studio Fallbacks'}
        </span>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-espresso-600 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Pixabay (e.g. pink peony, rose garland)..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-beige-200 bg-cream-50 focus:outline-none focus:border-rosegold-500"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-espresso-900 text-cream-100 text-xs font-medium hover:bg-rosegold-600"
        >
          Search
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((item) => (
          <button
            type="button"
            key={item.key}
            onClick={() => {
              setQuery('');
              setPreset(item.key);
            }}
            className={`px-2.5 py-1 rounded-full text-[11px] border ${
              preset === item.key
                ? 'bg-rosegold-500 text-cream-50 border-rosegold-500'
                : 'bg-cream-50 text-espresso-700 border-beige-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-amber-700">{error}</p>}

      {loading ? (
        <LoadingPetal label="Loading floral photography..." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {images.map((img) => {
            const selected = selectedUrl === img.url;
            return (
              <button
                type="button"
                key={img.id}
                onClick={() => onSelect(img.url, img.alt)}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all group ${
                  selected ? 'border-rosegold-500 ring-2 ring-blush-300' : 'border-transparent hover:border-rosegold-300'
                }`}
              >
                <img src={img.previewUrl || img.url} alt={img.alt} className="w-full h-full object-cover" />
                {selected && (
                  <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rosegold-500 text-cream-50 flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PixabayPicker;
