import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';

const WishlistPage = () => {
  const { items } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
          Saved Favorites
        </span>
        <h1 className="font-serif text-4xl font-semibold text-espresso-900 mt-1">
          Your Floral Wishlist ({items.length})
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="bg-cream-50 rounded-3xl border border-beige-200 p-14 text-center">
          <div className="w-14 h-14 rounded-full bg-blush-100 mx-auto flex items-center justify-center text-rosegold-600 mb-4">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-3xl text-espresso-900">No Saved Blooms Yet</h2>
          <p className="text-sm text-espresso-600 mt-2 mb-6">
            Tap the heart icon on any bouquet, Varmala, or garland to curate your favorites.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-espresso-900 text-cream-100 text-xs font-semibold uppercase tracking-wider"
          >
            Discover Creations <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product, idx) => (
            <ProductCard key={product._id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
