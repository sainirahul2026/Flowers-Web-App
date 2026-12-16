import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
  ChevronRight,
} from 'lucide-react';
import api from '../api/client';
import LoadingPetal from '../components/LoadingPetal';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatPrice } from '../utils/formatters';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wrappingStyle, setWrappingStyle] = useState('French Linen & Silk Ribbon');
  const [messageCard, setMessageCard] = useState('');

  // Review form
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
      setReviews(data.reviews || []);
      setRelated(data.related || []);
      setActiveImg(0);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [slug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to submit a review', 'info');
      return;
    }
    try {
      setSubmittingReview(true);
      const { data } = await api.post('/reviews', {
        productId: product._id,
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      showToast(data.message);
      setReviewTitle('');
      setReviewComment('');
      loadProduct();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingPetal label="Inspecting fresh petals..." />;
  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-espresso-900">Arrangement Not Found</h1>
        <Link
          to="/shop"
          className="inline-block mt-6 px-6 py-3 rounded-full bg-espresso-900 text-cream-100 text-xs uppercase tracking-wider"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  const images = product.images?.length
    ? product.images
    : [{ url: '/images/bouquet-roses.jpg', alt: product.name }];
  const wishlisted = isWishlisted(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-espresso-600 mb-6">
        <Link to="/" className="hover:text-rosegold-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-rosegold-600">Shop</Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-rosegold-600">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-espresso-900 font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-3xl overflow-hidden aspect-[4/4.4] bg-beige-100 border border-beige-200 shadow-luxury">
            <img
              src={images[activeImg]?.url}
              alt={images[activeImg]?.alt || product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 ${
                    activeImg === i ? 'border-rosegold-500' : 'border-beige-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.alt || product.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-sage-700">
                {product.category?.name}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-espresso-700">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.ratingAverage?.toFixed(1) || '4.9'} ({reviews.length} reviews)
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-espresso-900 mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-3xl font-semibold text-espresso-900">{formatPrice(product.price)}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-base text-espresso-600 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              <span className="ml-auto text-xs font-medium px-3 py-1 rounded-full bg-sage-50 text-sage-700 border border-sage-300">
                {product.stock > 0 ? `${product.stock} ready in atelier` : 'Currently Sold Out'}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-espresso-600 leading-relaxed">{product.description}</p>

          {/* Specifications */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-cream-200/70 border border-beige-200 text-xs">
            {product.stemCount && (
              <div>
                <span className="text-espresso-600 block">Composition</span>
                <span className="font-semibold text-espresso-900">{product.stemCount}</span>
              </div>
            )}
            {product.flowerTypes?.length > 0 && (
              <div>
                <span className="text-espresso-600 block">Botanicals</span>
                <span className="font-semibold text-espresso-900">{product.flowerTypes.join(', ')}</span>
              </div>
            )}
            {product.colors?.length > 0 && (
              <div>
                <span className="text-espresso-600 block">Palette</span>
                <span className="font-semibold text-espresso-900">{product.colors.join(', ')}</span>
              </div>
            )}
            <div>
              <span className="text-espresso-600 block">Delivery</span>
              <span className="font-semibold text-espresso-900">
                {product.sameDayDelivery ? 'Same-day & Midnight Eligible' : 'Scheduled Courier'}
              </span>
            </div>
          </div>

          {/* Gift & Wrapping Options */}
          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-700 mb-1.5">
                Presentation Style
              </label>
              <select
                value={wrappingStyle}
                onChange={(e) => setWrappingStyle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-50 text-xs focus:outline-none focus:border-rosegold-500"
              >
                <option value="French Linen & Silk Ribbon">French Linen &amp; Silk Ribbon</option>
                <option value="Blush Keepsake Box">Blush Keepsake Box</option>
                <option value="Chilled Bridal Chamber Box">Chilled Bridal Chamber Box</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-700 mb-1.5">
                Complimentary Calligraphy Card Message (Optional)
              </label>
              <input
                type="text"
                value={messageCard}
                onChange={(e) => setMessageCard(e.target.value)}
                placeholder="Write a personal sentiment..."
                className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-50 text-xs focus:outline-none focus:border-rosegold-500"
              />
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-full border border-beige-300 bg-cream-50 px-2 py-1">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-espresso-700 hover:text-espresso-900"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                className="p-2 text-espresso-700 hover:text-espresso-900"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() =>
                addToCart(product, quantity, {
                  wrappingStyle,
                  messageCard,
                })
              }
              disabled={product.stock === 0}
              className="flex-1 min-w-[200px] py-3.5 px-6 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock === 0 ? 'Sold Out' : 'Add to Floral Bag'}
            </button>

            <button
              onClick={() => toggleWishlist(product)}
              className={`p-3.5 rounded-full border transition-colors ${
                wishlisted
                  ? 'bg-rosegold-500 text-cream-50 border-rosegold-500'
                  : 'border-beige-300 bg-cream-50 text-espresso-900 hover:bg-blush-50'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Care & Guarantee */}
          <div className="pt-4 border-t border-beige-200 space-y-2.5 text-xs text-espresso-600">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-rosegold-500 shrink-0 mt-0.5" />
              <span>
                <strong className="text-espresso-900">Care Guide:</strong> {product.careInstructions}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-sage-700 shrink-0" />
              <span>Complimentary chilled delivery on orders above ₹1,999.</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-sage-700 shrink-0" />
              <span>Freshness guaranteed by Bloom &amp; Bliss Florists.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 pt-12 border-t border-beige-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-serif text-3xl font-semibold text-espresso-900">Patron Reviews</h2>
          <p className="text-sm text-espresso-600 mt-1 mb-6">
            Share your experience with this floral creation.
          </p>

          <form
            onSubmit={handleReviewSubmit}
            className="bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-700 mb-1.5">
                Your Rating
              </label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => setRating(num)}
                    className="p-1"
                    aria-label={`Rate ${num} stars`}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        num <= rating ? 'fill-amber-400 text-amber-400' : 'text-beige-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              placeholder="Headline (optional)"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
            <textarea
              rows={3}
              required
              placeholder="Write about petal freshness, fragrance, and presentation..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="px-6 py-2.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-wider"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-cream-50 rounded-3xl border border-beige-200 p-8 text-center text-sm text-espresso-600">
              Be the first patron to review this arrangement.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="bg-cream-50 rounded-2xl border border-beige-200 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] text-espresso-600">{formatDate(rev.createdAt)}</span>
                </div>
                {rev.title && <h4 className="font-serif text-lg font-semibold text-espresso-900">{rev.title}</h4>}
                <p className="text-sm text-espresso-600 leading-relaxed">{rev.comment}</p>
                <p className="text-xs font-semibold text-espresso-900 pt-1">{rev.user?.name || 'Patron'}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-beige-200">
          <h2 className="font-serif text-3xl font-semibold text-espresso-900 mb-6">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item, idx) => (
              <ProductCard key={item._id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;
