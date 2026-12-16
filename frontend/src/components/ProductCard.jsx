import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { formatPrice } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ProductCard = ({ product, index = 0 }) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const wishlisted = isWishlisted(product._id);
  const primaryImg = product.images?.[0]?.url || '/images/bouquet-roses.jpg';
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="group bg-cream-50 rounded-2xl border border-beige-200/90 overflow-hidden shadow-sm hover:shadow-luxury transition-all duration-400 flex flex-col"
    >
      <div className="relative aspect-[4/4.6] overflow-hidden bg-beige-100">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImg}
            alt={product.images?.[0]?.alt || product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.isBestSeller && (
            <span className="inline-flex items-center gap-1 bg-cream-50/95 backdrop-blur-sm text-espresso-900 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border border-beige-200">
              <Sparkles className="w-3 h-3 text-rosegold-500" /> Best Seller
            </span>
          )}
          {discountPct > 0 && (
            <span className="inline-flex items-center bg-rosegold-500 text-cream-50 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full w-fit">
              Save {discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200 ${
            wishlisted
              ? 'bg-rosegold-500 text-cream-50 shadow-soft'
              : 'bg-cream-50/85 text-espresso-900 hover:bg-cream-50'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick add bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button
            onClick={() => addToCart(product, 1)}
            disabled={product.stock === 0}
            className="w-full py-2.5 px-4 rounded-full bg-espresso-900/92 hover:bg-rosegold-600 text-cream-100 text-xs font-medium tracking-wider uppercase flex items-center justify-center gap-2 backdrop-blur-sm transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock === 0 ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] uppercase tracking-[0.14em] text-sage-700 font-medium truncate">
              {product.category?.name || 'Signature Bloom'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-espresso-700 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.ratingAverage?.toFixed(1) || '4.9'}
            </span>
          </div>

          <Link to={`/product/${product.slug}`} className="block group-hover:text-rosegold-600 transition-colors">
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-espresso-900 leading-snug line-clamp-2">
              {product.name}
            </h3>
          </Link>

          {product.shortDescription && (
            <p className="mt-1.5 text-xs text-espresso-600 line-clamp-2 leading-relaxed">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-beige-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base sm:text-lg font-semibold text-espresso-900">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-espresso-600 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          <button
            onClick={() => addToCart(product, 1)}
            disabled={product.stock === 0}
            className="sm:hidden inline-flex items-center gap-1.5 text-xs font-medium text-rosegold-600 border border-rosegold-300 rounded-full px-3 py-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
