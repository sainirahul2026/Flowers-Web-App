import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Check, Send, ShoppingBag } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/formatters';

const ARRANGEMENT_TYPES = [
  { label: 'Custom Bouquet', base: 2499 },
  { label: 'Wedding Varmala', base: 6499 },
  { label: 'Bridal Garland & Jewellery', base: 3499 },
  { label: 'Event & Festival Decor', base: 4499 },
];

const FLOWERS = [
  { name: 'Blush Garden Roses', add: 450 },
  { name: 'White Peonies', add: 650 },
  { name: 'Ivory Mogra Jasmine', add: 400 },
  { name: 'Dutch Tulips', add: 550 },
  { name: 'Baby’s Breath Clouds', add: 250 },
  { name: 'Silver Eucalyptus', add: 200 },
  { name: 'Pink Lotus Blooms', add: 500 },
  { name: 'Golden Marigolds', add: 300 },
];

const PALETTES = [
  { name: 'Blush & Cream', swatch: 'from-[#F6DADF] to-[#FCF9F5]' },
  { name: 'Sage & Ivory', swatch: 'from-[#A3B6A6] to-[#FAF5EE]' },
  { name: 'Rose Gold Romance', swatch: 'from-[#C58B7D] to-[#F6DADF]' },
  { name: 'Festive Lotus & Gold', swatch: 'from-[#E8A87C] to-[#F6DADF]' },
];

const WRAPPINGS = [
  { name: 'French Linen & Silk Ribbon', add: 0 },
  { name: 'Velvet Parisian Hatbox', add: 499 },
  { name: 'Matte Ceramic Vase', add: 699 },
  { name: 'Chilled Muslin Keep-Box', add: 399 },
];

const SIZES = [
  { name: 'Petite', multiplier: 0.85 },
  { name: 'Classic', multiplier: 1 },
  { name: 'Grand Luxe', multiplier: 1.35 },
  { name: 'Royal Bespoke', multiplier: 1.75 },
];

const BouquetBuilder = ({ customizableProduct = null, compact = false }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const tomorrow = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];

  const [arrangementType, setArrangementType] = useState('Custom Bouquet');
  const [selectedFlowers, setSelectedFlowers] = useState(['Blush Garden Roses', 'Silver Eucalyptus']);
  const [colorPalette, setColorPalette] = useState('Blush & Cream');
  const [wrappingStyle, setWrappingStyle] = useState('French Linen & Silk Ribbon');
  const [size, setSize] = useState('Classic');
  const [occasion, setOccasion] = useState('Anniversary');
  const [eventDate, setEventDate] = useState(tomorrow);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const estimatedPrice = useMemo(() => {
    const typeObj = ARRANGEMENT_TYPES.find((t) => t.label === arrangementType) || ARRANGEMENT_TYPES[0];
    const flowerCost = selectedFlowers.reduce((sum, f) => {
      const match = FLOWERS.find((item) => item.name === f);
      return sum + (match?.add || 0);
    }, 0);
    const wrapCost = WRAPPINGS.find((w) => w.name === wrappingStyle)?.add || 0;
    const sizeMult = SIZES.find((s) => s.name === size)?.multiplier || 1;
    return Math.round((typeObj.base + flowerCost + wrapCost) * sizeMult);
  }, [arrangementType, selectedFlowers, wrappingStyle, size]);

  const toggleFlower = (name) => {
    setSelectedFlowers((prev) =>
      prev.includes(name) ? (prev.length > 1 ? prev.filter((f) => f !== name) : prev) : [...prev, name]
    );
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerPhone) {
      showToast('Please enter your name, email, and phone number for the atelier consultation.', 'error');
      return;
    }
    try {
      setSubmitting(true);
      const { data } = await api.post('/custom-orders', {
        customerName,
        customerEmail,
        customerPhone,
        arrangementType,
        selectedFlowers,
        colorPalette,
        wrappingStyle,
        size,
        occasion,
        eventDate,
        budget: estimatedPrice,
        estimatedPrice,
        notes,
      });
      setSubmittedOrder(data.customOrder);
      showToast('Bespoke floral request sent to our atelier!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to submit custom request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAddCustom = () => {
    if (!customizableProduct) return;
    addToCart(customizableProduct, 1, {
      wrappingStyle,
      ribbonColor: colorPalette,
      messageCard: `${arrangementType} (${size}) — ${selectedFlowers.join(', ')}`,
      extraNote: notes,
    });
  };

  return (
    <div className="bg-cream-50 rounded-3xl border border-beige-200 shadow-luxury overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Studio Controls */}
        <form onSubmit={handleSubmitRequest} className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-rosegold-600 font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Bespoke Floral Atelier
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900 mt-1">
              Customize Your Bouquet &amp; Garland
            </h3>
            <p className="text-sm text-espresso-600 mt-1.5">
              Select your blooms, palette, wrapping, and dimensions for a one-of-a-kind composition.
            </p>
          </div>

          {/* 1. Arrangement Type */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-700 mb-2.5">
              1. Creation Style
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {ARRANGEMENT_TYPES.map((t) => (
                <button
                  type="button"
                  key={t.label}
                  onClick={() => setArrangementType(t.label)}
                  className={`px-3.5 py-2.5 rounded-xl text-left border text-xs transition-all ${
                    arrangementType === t.label
                      ? 'border-rosegold-500 bg-blush-50 text-espresso-900 font-semibold shadow-sm'
                      : 'border-beige-200 bg-cream-100 text-espresso-700 hover:border-rosegold-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{t.label}</span>
                    {arrangementType === t.label && <Check className="w-3.5 h-3.5 text-rosegold-600" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Flower Varieties */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-700 mb-2.5">
              2. Signature Stems ({selectedFlowers.length} selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {FLOWERS.map((flower) => {
                const active = selectedFlowers.includes(flower.name);
                return (
                  <button
                    type="button"
                    key={flower.name}
                    onClick={() => toggleFlower(flower.name)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                      active
                        ? 'bg-espresso-900 text-cream-100 border-espresso-900'
                        : 'bg-cream-100 text-espresso-700 border-beige-200 hover:border-rosegold-400'
                    }`}
                  >
                    {flower.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Palette & Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-700 mb-2.5">
                3. Color Palette
              </label>
              <div className="space-y-2">
                {PALETTES.map((p) => (
                  <button
                    type="button"
                    key={p.name}
                    onClick={() => setColorPalette(p.name)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs transition-all ${
                      colorPalette === p.name
                        ? 'border-rosegold-500 bg-blush-50 font-semibold'
                        : 'border-beige-200 bg-cream-100'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full bg-gradient-to-br ${p.swatch} border border-beige-300`} />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso-700 mb-2.5">
                4. Scale &amp; Wrapping
              </label>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {SIZES.map((s) => (
                  <button
                    type="button"
                    key={s.name}
                    onClick={() => setSize(s.name)}
                    className={`py-2 px-2.5 rounded-xl border text-xs transition-all ${
                      size === s.name
                        ? 'border-rosegold-500 bg-blush-50 font-semibold text-espresso-900'
                        : 'border-beige-200 bg-cream-100 text-espresso-700'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              <select
                value={wrappingStyle}
                onChange={(e) => setWrappingStyle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
              >
                {WRAPPINGS.map((w) => (
                  <option key={w.name} value={w.name}>
                    {w.name} {w.add > 0 ? `(+${formatPrice(w.add)})` : '(Complimentary)'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 5. Contact & Event Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-beige-200">
            <input
              type="text"
              placeholder="Your Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
            <input
              type="email"
              placeholder="Email Address *"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
              className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
            <input
              type="tel"
              placeholder="Phone Number *"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              required
              className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Occasion (Wedding, Birthday, Proposal)"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
            <input
              type="date"
              value={eventDate}
              min={tomorrow}
              onChange={(e) => setEventDate(e.target.value)}
              required
              className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
          </div>

          {!compact && (
            <textarea
              rows={2}
              placeholder="Ribbon inscription, fragrance preference, or outfit color matching notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />
          )}

          {submittedOrder && (
            <div className="p-3.5 rounded-2xl bg-sage-50 border border-sage-300 text-xs text-sage-700">
              Request confirmed! Our lead florist will reach out shortly regarding your{' '}
              <strong>{submittedOrder.arrangementType}</strong> ({submittedOrder.size}).
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Sending to Atelier...' : 'Request Custom Design'}
            </button>

            {customizableProduct && (
              <button
                type="button"
                onClick={handleQuickAddCustom}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-rosegold-400 text-rosegold-700 hover:bg-blush-50 text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add Custom Composition ({formatPrice(customizableProduct.price)})
              </button>
            )}
          </div>
        </form>

        {/* Right Live Visual Preview */}
        <div className="lg:col-span-5 bg-gradient-to-br from-blush-100/70 via-beige-100 to-sage-50 p-6 sm:p-8 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-beige-200">
          <div className="relative rounded-2xl overflow-hidden aspect-[4/3.5] shadow-soft">
            <img
              src={
                arrangementType.includes('Varmala') || arrangementType.includes('Bridal')
                  ? '/images/wedding-varmala.jpg'
                  : arrangementType.includes('Festival')
                  ? '/images/festival-decor.jpg'
                  : '/images/hero-floral.jpg'
              }
              alt={arrangementType}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/65 via-transparent to-transparent flex items-end p-5">
              <div className="text-cream-100">
                <p className="text-[10px] uppercase tracking-[0.2em] text-blush-200">{colorPalette}</p>
                <p className="font-serif text-2xl font-semibold">{arrangementType}</p>
              </div>
            </div>
          </div>

          <motion.div
            key={estimatedPrice}
            initial={{ opacity: 0.6, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-cream-50/95 backdrop-blur-sm rounded-2xl p-5 border border-beige-200 space-y-2.5"
          >
            <div className="flex justify-between text-xs text-espresso-600">
              <span>Scale</span>
              <span className="font-semibold text-espresso-900">{size}</span>
            </div>
            <div className="flex justify-between text-xs text-espresso-600">
              <span>Presentation</span>
              <span className="font-semibold text-espresso-900">{wrappingStyle}</span>
            </div>
            <div className="flex justify-between text-xs text-espresso-600 gap-4">
              <span>Selected Blooms</span>
              <span className="font-medium text-espresso-900 text-right">{selectedFlowers.join(', ')}</span>
            </div>
            <div className="pt-3 border-t border-beige-200 flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-wider text-espresso-600 font-semibold">
                Estimated Atelier Quote
              </span>
              <span className="font-serif text-3xl font-semibold text-rosegold-600">
                {formatPrice(estimatedPrice)}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BouquetBuilder;
