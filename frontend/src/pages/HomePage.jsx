import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Copy,
  Check,
  Star,
  Instagram,
  Mail,
  Heart,
  Flower2,
  X,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import BouquetBuilder from '../components/BouquetBuilder';
import LoadingPetal from '../components/LoadingPetal';
import { useToast } from '../context/ToastContext';

const SectionHeading = ({ eyebrow, title, subtitle, actionTo, actionLabel }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
    <div>
      {eyebrow && (
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600 block mb-1.5">
          {eyebrow}
        </span>
      )}
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-espresso-900 leading-tight">
        {title}
      </h2>
      {subtitle && <p className="text-sm text-espresso-600 mt-1.5 max-w-2xl">{subtitle}</p>}
    </div>
    {actionTo && (
      <Link
        to={actionTo}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-espresso-900 hover:text-rosegold-600 border-b border-espresso-900/30 hover:border-rosegold-500 pb-1 w-fit transition-colors shrink-0"
      >
        {actionLabel || 'View All'} <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    )}
  </div>
);

const HomePage = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [catRes, prodRes, bannerRes, couponRes, revRes, pixRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products', { params: { limit: 40 } }),
          api.get('/banners'),
          api.get('/coupons/public'),
          api.get('/reviews/featured'),
          api.get('/pixabay/search', { params: { preset: 'bouquets', perPage: 8 } }),
        ]);
        setCategories(catRes.data.categories || []);
        setProducts(prodRes.data.products || []);
        setBanners(bannerRes.data.banners || []);
        setCoupons(couponRes.data.coupons || []);
        setReviews(revRes.data.reviews || []);
        setGalleryImages(pixRes.data.images || []);
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const heroBanner = banners.find((b) => b.placement === 'hero') || {
    eyebrow: 'AUTUMN / BRIDAL ATELIER 2026',
    title: 'Where Fresh Petals Meet Timeless Luxury',
    subtitle:
      'Couture garden bouquets, heirloom Wedding Varmalas, and bespoke botanical arrangements delivered with morning dew.',
    ctaText: 'Shop Signature Blooms',
    ctaLink: '/shop',
    image: '/images/hero-floral.jpg',
  };

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const premiumBouquets = products
    .filter((p) => ['flower-bouquets', 'rose-flowers', 'fresh-flowers'].includes(p.category?.slug))
    .slice(0, 4);
  const varmalaProducts = products.filter((p) => p.category?.slug === 'wedding-varmala').slice(0, 4);
  const bridalProducts = products
    .filter((p) => ['bridal-garlands', 'wedding-flower-jewellery'].includes(p.category?.slug))
    .slice(0, 4);
  const trendingProducts = products.filter((p) => p.isTrending).slice(0, 4);
  const customizableProduct = products.find((p) => p.isCustomizable) || products[0] || null;

  const copyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Coupon ${code} copied to clipboard`);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      setSubscribing(true);
      const { data } = await api.post('/newsletter/subscribe', { email: newsletterEmail });
      showToast(data.message || 'Subscribed to Bloom & Bliss!');
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to subscribe right now', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) return <LoadingPetal label="Opening the Bloom & Bliss Atelier..." />;

  return (
    <div className="overflow-x-hidden">
      {/* 6. PREMIUM HERO SECTION */}
      <section className="relative bg-gradient-to-br from-cream-200 via-blush-50 to-beige-100 botanical-pattern border-b border-beige-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-50/90 border border-blush-300 text-[11px] font-semibold uppercase tracking-[0.22em] text-rosegold-600">
                <Sparkles className="w-3.5 h-3.5" /> {heroBanner.eyebrow}
              </span>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[62px] font-semibold text-espresso-900 leading-[1.06] tracking-tight">
                {heroBanner.title}
              </h1>

              <p className="text-base sm:text-lg text-espresso-600 max-w-xl leading-relaxed">
                {heroBanner.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={heroBanner.ctaLink || '/shop'}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-widest transition-all shadow-soft"
                >
                  {heroBanner.ctaText || 'Shop Signature Blooms'} <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/customize"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-espresso-900/30 bg-cream-50/80 hover:bg-blush-100 text-espresso-900 text-xs font-semibold uppercase tracking-widest transition-colors"
                >
                  Customize Bouquet
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-espresso-600">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sage-500" />
                  Hand-cut every dawn
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rosegold-500" />
                  Chilled white-glove delivery
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-espresso-900" />
                  11 curated floral collections
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-[28px] overflow-hidden aspect-[4/3.3] shadow-luxury border-4 border-cream-50">
                <img
                  src={heroBanner.image || '/images/hero-floral.jpg'}
                  alt={heroBanner.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/30 via-transparent to-transparent" />
              </div>
              <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-5 bg-cream-50/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-beige-200 shadow-luxury">
                <div className="w-10 h-10 rounded-full bg-blush-100 flex items-center justify-center text-rosegold-600">
                  <Flower2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-serif text-lg font-semibold text-espresso-900 leading-none">
                    4.9 ★ Atelier Rating
                  </p>
                  <p className="text-[11px] text-espresso-600 mt-1">Trusted for 2,400+ luxury celebrations</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. SHOP BY CATEGORY (All 11 categories) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeading
          eyebrow="Curated Botanical Worlds"
          title="Shop by Category"
          subtitle="From daily cut stems and velvet Ecuadorian roses to heirloom Wedding Varmalas and festival florals."
          actionTo="/shop"
          actionLabel="Explore Full Catalog"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.25) }}
            >
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group relative block rounded-2xl overflow-hidden aspect-[4/3.1] bg-beige-100 border border-beige-200 shadow-sm hover:shadow-luxury transition-all"
              >
                <img
                  src={cat.image || '/images/fresh-flowers.jpg'}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/80 via-espresso-900/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-cream-100">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold leading-snug">{cat.name}</h3>
                  <span className="inline-flex items-center gap-1 text-[11px] text-blush-200 mt-0.5 group-hover:translate-x-1 transition-transform">
                    Shop Collection <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 8. BEST SELLING FLOWERS */}
      <section className="bg-cream-200/70 border-y border-beige-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Most Adored Creations"
            title="Best Selling Flowers"
            subtitle="Signature bouquets and floral suites chosen most often by our discerning patrons."
            actionTo="/shop?sort=bestseller"
            actionLabel="Shop Best Sellers"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* 9. PREMIUM BOUQUETS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeading
          eyebrow="French Linen & Silk Ribbon"
          title="Premium Bouquets"
          subtitle="Hand-tied garden roses, Dutch tulips, and ruffled peonies conditioned for lasting radiance."
          actionTo="/shop?category=flower-bouquets"
          actionLabel="View All Bouquets"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {premiumBouquets.map((p, i) => (
            <ProductCard key={p._id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* 10. WEDDING VARMALA COLLECTION */}
      <section className="bg-gradient-to-br from-blush-50 via-cream-100 to-beige-100 border-y border-beige-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-6 rounded-3xl overflow-hidden aspect-[4/3] shadow-luxury border-4 border-cream-50">
              <img
                src="/images/wedding-varmala.jpg"
                alt="Wedding Varmala Collection"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
                Heirloom Jaimala Atelier
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-espresso-900 leading-tight">
                Wedding Varmala Collection
              </h2>
              <p className="text-sm sm:text-base text-espresso-600 leading-relaxed">
                Hand-strung at sunrise using chilled ivory mogra buds, velvety rose petals, and sculptural lotus
                medallions—balanced to sit weightlessly throughout your ceremony.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/shop?category=wedding-varmala"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Shop Varmala Pair <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/customize"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-espresso-900/30 bg-cream-50 text-espresso-900 text-xs font-semibold uppercase tracking-wider hover:bg-blush-100"
                >
                  Match Bridal Outfit
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(varmalaProducts.length ? varmalaProducts : bestSellers.slice(0, 2)).map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* 11. BRIDAL COLLECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeading
          eyebrow="Haldi, Mehendi & Muhurtham"
          title="Bridal Garlands &amp; Floral Jewellery"
          subtitle="Delicate fresh floral haathphools, maang tikkas, jhumkas, and fragrant hair venis."
          actionTo="/shop?category=wedding-flower-jewellery"
          actionLabel="Explore Bridal Suite"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(bridalProducts.length ? bridalProducts : products.slice(0, 4)).map((p, i) => (
            <ProductCard key={p._id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* 12. TRENDING PRODUCTS */}
      <section className="bg-sage-50/70 border-y border-beige-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="This Week in the Atelier"
            title="Trending Floral Creations"
            subtitle="Seasonal icons capturing hearts across Mumbai, Delhi, and Bengaluru."
            actionTo="/shop?sort=rating"
            actionLabel="View Trending"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingProducts.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* 13. SPECIAL OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeading
          eyebrow="Atelier Privileges"
          title="Special Offers &amp; Seasonal Codes"
          subtitle="Apply these curated codes at checkout for complimentary luxury savings."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <div
              key={coupon._id}
              className="rounded-3xl border border-blush-300/70 bg-gradient-to-br from-blush-50 via-cream-50 to-beige-100 p-6 flex flex-col justify-between shadow-sm"
            >
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rosegold-600">
                  Limited Seasonal Privilege
                </span>
                <h3 className="font-serif text-3xl font-semibold text-espresso-900 mt-2">
                  {coupon.discountType === 'percentage'
                    ? `${coupon.discountValue}% Off`
                    : `₹${coupon.discountValue} Off`}
                </h3>
                <p className="text-xs text-espresso-600 mt-1.5 leading-relaxed">{coupon.description}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-beige-200 flex items-center justify-between gap-3">
                <code className="px-3.5 py-1.5 rounded-full bg-cream-100 border border-dashed border-rosegold-400 text-xs font-bold tracking-widest text-espresso-900">
                  {coupon.code}
                </code>
                <button
                  onClick={() => copyCoupon(coupon.code)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rosegold-600 hover:text-espresso-900"
                >
                  {copiedCode === coupon.code ? (
                    <>
                      <Check className="w-4 h-4 text-sage-700" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Code
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 14. CUSTOMIZE YOUR BOUQUET */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <BouquetBuilder customizableProduct={customizableProduct} compact />
      </section>

      {/* 15. CUSTOMER TESTIMONIALS */}
      <section className="bg-cream-200/70 border-y border-beige-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Patron Stories"
            title="Customer Testimonials"
            subtitle="Words from brides, hosts, and thoughtful gift-givers who trusted our blooms."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev._id}
                className="bg-cream-50 rounded-3xl p-6 sm:p-7 border border-beige-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {Array.from({ length: rev.rating || 5 }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  {rev.title && (
                    <h4 className="font-serif text-xl font-semibold text-espresso-900 mb-2">
                      &ldquo;{rev.title}&rdquo;
                    </h4>
                  )}
                  <p className="text-sm text-espresso-600 leading-relaxed">{rev.comment}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-beige-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-espresso-900">{rev.user?.name || 'Verified Patron'}</span>
                  {rev.product?.slug && (
                    <Link to={`/product/${rev.product.slug}`} className="text-rosegold-600 hover:underline truncate max-w-[160px]">
                      {rev.product.name}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 16. INSTAGRAM GALLERY (Pixabay API Powered) */}
      <section id="instagram-gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeading
          eyebrow="@bloomandbliss.atelier"
          title="Floral Journal &amp; Instagram Gallery"
          subtitle="Daily petal inspirations curated from our studio and botanical photography archives."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {galleryImages.slice(0, 8).map((img) => (
            <button
              key={img.id}
              onClick={() => setLightboxImg(img)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-beige-100 border border-beige-200 focus:outline-none"
            >
              <img
                src={img.previewUrl || img.url}
                alt={img.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-espresso-900/0 group-hover:bg-espresso-900/35 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-50/90 text-espresso-900 text-xs font-medium">
                  <Instagram className="w-3.5 h-3.5 text-rosegold-600" /> View
                </span>
              </div>
            </button>
          ))}
        </div>

        {lightboxImg && (
          <div
            className="fixed inset-0 z-[130] bg-espresso-900/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightboxImg(null)}
          >
            <div
              className="relative max-w-2xl w-full bg-cream-50 rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setLightboxImg(null)}
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-cream-50/90 flex items-center justify-center text-espresso-900"
              >
                <X className="w-4 h-4" />
              </button>
              <img src={lightboxImg.url} alt={lightboxImg.alt} className="w-full max-h-[70vh] object-cover" />
              <div className="p-4 flex items-center justify-between text-xs text-espresso-600">
                <span className="capitalize">{lightboxImg.alt}</span>
                <span className="flex items-center gap-1 text-rosegold-600 font-medium">
                  <Heart className="w-3.5 h-3.5 fill-current" /> {lightboxImg.photographer}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 17. NEWSLETTER SUBSCRIPTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-3xl bg-gradient-to-r from-blush-100 via-cream-200 to-sage-100 border border-beige-200 p-8 sm:p-12 text-center shadow-luxury">
          <div className="w-12 h-12 rounded-full bg-cream-50 mx-auto flex items-center justify-center text-rosegold-600 mb-4 border border-blush-300">
            <Mail className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
            The Botanical Letter
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900 mt-1">
            Receive 15% Off Your First Bouquet
          </h2>
          <p className="text-sm text-espresso-600 mt-2 max-w-lg mx-auto">
            Join our private list for seasonal peony alerts, bridal lookbooks, and festive garland previews.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address..."
              className="flex-1 px-5 py-3 rounded-full bg-cream-50 border border-beige-300 text-sm focus:outline-none focus:border-rosegold-500"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-7 py-3 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-60"
            >
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
