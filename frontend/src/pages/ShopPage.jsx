import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import LoadingPetal from '../components/LoadingPetal';

const OCCASIONS = ['All', 'Wedding', 'Anniversary', 'Birthday', 'Haldi', 'Diwali', 'Housewarming'];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const occasion = searchParams.get('occasion') || '';

  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/products', {
          params: {
            category: selectedCategory || undefined,
            search: searchQuery || undefined,
            sort,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            occasion: occasion && occasion !== 'All' ? occasion : undefined,
            limit: 48,
          },
        });
        setProducts(data.products || []);
        setTotal(data.total || 0);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory, searchQuery, sort, minPrice, maxPrice, occasion]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const clearFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="pb-8 border-b border-beige-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
            Bloom &amp; Bliss Collection
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-espresso-900 mt-1">
            {activeCategoryObj ? activeCategoryObj.name : 'All Floral Creations'}
          </h1>
          <p className="text-sm text-espresso-600 mt-1.5 max-w-2xl">
            {activeCategoryObj?.description ||
              'Explore hand-tied garden bouquets, fresh cut blooms, heirloom wedding varmalas, and festive floral installations.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full border border-beige-300 bg-cream-50 text-xs font-semibold"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
          </button>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-4 py-2 rounded-full border border-beige-300 bg-cream-50 text-xs font-medium focus:outline-none focus:border-rosegold-500"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="bestseller">Sort: Best Selling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        {/* Sidebar Filters */}
        <aside className={`lg:col-span-3 space-y-6 ${filtersOpen ? 'block' : 'hidden lg:block'}`}>
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search flowers..."
              className="w-full pl-9 pr-4 py-2.5 rounded-full border border-beige-200 bg-cream-50 text-xs focus:outline-none focus:border-rosegold-500"
            />
          </form>

          {/* Categories */}
          <div className="bg-cream-50 rounded-2xl border border-beige-200 p-5">
            <h3 className="font-serif text-xl font-semibold text-espresso-900 mb-3">Categories</h3>
            <div className="space-y-1">
              <button
                onClick={() => updateParam('category', '')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors ${
                  !selectedCategory
                    ? 'bg-espresso-900 text-cream-100 font-semibold'
                    : 'text-espresso-700 hover:bg-beige-100'
                }`}
              >
                All Collections
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => updateParam('category', cat.slug)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors ${
                    selectedCategory === cat.slug
                      ? 'bg-espresso-900 text-cream-100 font-semibold'
                      : 'text-espresso-700 hover:bg-beige-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div className="bg-cream-50 rounded-2xl border border-beige-200 p-5 space-y-3">
            <h3 className="font-serif text-xl font-semibold text-espresso-900">Price Range (₹)</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => updateParam('minPrice', e.target.value)}
                className="px-3 py-2 rounded-xl border border-beige-200 bg-cream-100 text-xs"
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className="px-3 py-2 rounded-xl border border-beige-200 bg-cream-100 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: 'Under ₹2,500', min: '', max: '2500' },
                { label: '₹2,500 – ₹5,000', min: '2500', max: '5000' },
                { label: 'Luxury ₹5,000+', min: '5000', max: '' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    if (preset.min) next.set('minPrice', preset.min);
                    else next.delete('minPrice');
                    if (preset.max) next.set('maxPrice', preset.max);
                    else next.delete('maxPrice');
                    setSearchParams(next);
                  }}
                  className="px-2.5 py-1 rounded-full bg-beige-100 hover:bg-blush-100 text-[11px] text-espresso-800"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Occasion Filter */}
          <div className="bg-cream-50 rounded-2xl border border-beige-200 p-5 space-y-3">
            <h3 className="font-serif text-xl font-semibold text-espresso-900">Occasion</h3>
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  onClick={() => updateParam('occasion', occ === 'All' ? '' : occ)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                    (occ === 'All' && !occasion) || occasion === occ
                      ? 'bg-rosegold-500 text-cream-50 border-rosegold-500'
                      : 'bg-cream-100 text-espresso-700 border-beige-200'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          {(selectedCategory || searchQuery || minPrice || maxPrice || occasion) && (
            <button
              onClick={clearFilters}
              className="w-full py-2.5 rounded-full border border-beige-300 text-xs font-semibold text-espresso-700 hover:bg-blush-50 flex items-center justify-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" /> Clear All Filters
            </button>
          )}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-5 text-xs text-espresso-600">
            <span>Showing {products.length} of {total} floral arrangements</span>
          </div>

          {loading ? (
            <LoadingPetal />
          ) : products.length === 0 ? (
            <div className="bg-cream-50 rounded-3xl border border-beige-200 p-14 text-center">
              <h3 className="font-serif text-3xl text-espresso-900">No blooms match your filters</h3>
              <p className="text-sm text-espresso-600 mt-2 mb-6">
                Try clearing filters or explore our bespoke customization studio.
              </p>
              <button
                onClick={clearFilters}
                className="px-6 py-2.5 rounded-full bg-espresso-900 text-cream-100 text-xs font-semibold uppercase tracking-wider"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product, idx) => (
                <ProductCard key={product._id} product={product} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
