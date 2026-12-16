import React, { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle2, EyeOff } from 'lucide-react';
import api from '../../api/client';
import LoadingPetal from '../../components/LoadingPetal';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/formatters';

export const AdminCoupons = () => {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState(15);
  const [minOrderAmount, setMinOrderAmount] = useState(1000);
  const [expiresAt, setExpiresAt] = useState('2027-06-01');

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/admin/coupons');
    setCoupons(data.coupons || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/coupons', {
        code: code.toUpperCase(),
        description,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
        expiresAt,
      });
      showToast('Coupon created!');
      setCode('');
      setDescription('');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error creating coupon', 'error');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/coupons/${id}`);
    showToast('Coupon deleted', 'info');
    load();
  };

  if (loading) return <LoadingPetal />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form onSubmit={handleCreate} className="lg:col-span-4 bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-3.5 h-fit">
        <h2 className="font-serif text-2xl font-semibold text-espresso-900">Create Coupon</h2>
        <input
          type="text"
          required
          placeholder="CODE (e.g. SPRING20)"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs uppercase"
        />
        <input
          type="text"
          placeholder="Offer description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
          </select>
          <input
            type="number"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            placeholder="Min order ₹"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
          />
          <input
            type="date"
            required
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
          />
        </div>
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-espresso-900 text-cream-100 text-xs font-semibold"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </form>

      <div className="lg:col-span-8 space-y-3">
        {coupons.map((c) => (
          <div key={c._id} className="bg-cream-50 rounded-2xl border border-beige-200 p-4 flex items-center justify-between gap-4">
            <div>
              <span className="px-3 py-1 rounded-full bg-blush-100 text-rosegold-700 font-bold text-xs tracking-wider">
                {c.code}
              </span>
              <p className="text-xs text-espresso-700 mt-1.5">{c.description}</p>
              <p className="text-[11px] text-espresso-600 mt-0.5">
                {c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} off`} • Min{' '}
                {formatPrice(c.minOrderAmount)} • Expires {formatDate(c.expiresAt)}
              </p>
            </div>
            <button onClick={() => handleDelete(c._id)} className="p-2 rounded-xl hover:bg-rose-50 text-rose-700">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminReviews = () => {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/admin/reviews');
    setReviews(data.reviews || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (id) => {
    await api.put(`/admin/reviews/${id}/toggle`);
    showToast('Review visibility updated');
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/reviews/${id}`);
    showToast('Review deleted', 'info');
    load();
  };

  if (loading) return <LoadingPetal />;

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl font-semibold text-espresso-900">Manage Reviews</h2>
      {reviews.map((r) => (
        <div key={r._id} className="bg-cream-50 rounded-2xl border border-beige-200 p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-espresso-900">{r.user?.name}</span>
              <span className="text-espresso-600">on {r.product?.name}</span>
              <span className="text-amber-500 font-semibold">{r.rating} ★</span>
            </div>
            {r.title && <p className="font-serif text-lg font-semibold">{r.title}</p>}
            <p className="text-xs text-espresso-600">{r.comment}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => toggle(r._id)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs border ${
                r.isApproved ? 'bg-sage-50 text-sage-700 border-sage-300' : 'bg-beige-100 text-espresso-700 border-beige-300'
              }`}
            >
              {r.isApproved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {r.isApproved ? 'Approved' : 'Hidden'}
            </button>
            <button onClick={() => remove(r._id)} className="p-2 rounded-xl hover:bg-rose-50 text-rose-700">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export const AdminBanners = () => {
  const { showToast } = useToast();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('/images/hero-floral.jpg');
  const [placement, setPlacement] = useState('hero');

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/admin/banners');
    setBanners(data.banners || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/banners', { title, subtitle, image, placement });
    showToast('Banner added!');
    setTitle('');
    setSubtitle('');
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/banners/${id}`);
    showToast('Banner deleted', 'info');
    load();
  };

  if (loading) return <LoadingPetal />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form onSubmit={handleCreate} className="lg:col-span-4 bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-3.5 h-fit">
        <h2 className="font-serif text-2xl font-semibold text-espresso-900">Add Homepage Banner</h2>
        <input
          type="text"
          required
          placeholder="Banner Headline *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        />
        <textarea
          rows={2}
          placeholder="Subtitle"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        />
        <input
          type="text"
          required
          placeholder="Image URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        />
        <select
          value={placement}
          onChange={(e) => setPlacement(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        >
          <option value="hero">Hero Placement</option>
          <option value="varmala">Varmala Section</option>
          <option value="bridal">Bridal Section</option>
          <option value="offer">Offer Section</option>
        </select>
        <button
          type="submit"
          className="w-full py-2.5 rounded-full bg-espresso-900 text-cream-100 text-xs font-semibold"
        >
          Save Banner
        </button>
      </form>

      <div className="lg:col-span-8 space-y-4">
        {banners.map((b) => (
          <div key={b._id} className="bg-cream-50 rounded-2xl border border-beige-200 p-4 flex items-center gap-4">
            <img src={b.image} alt={b.title} className="w-24 h-16 rounded-xl object-cover shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-rosegold-600 font-semibold">{b.placement}</span>
              <p className="font-serif text-lg font-semibold text-espresso-900 truncate">{b.title}</p>
              <p className="text-xs text-espresso-600 truncate">{b.subtitle}</p>
            </div>
            <button onClick={() => handleDelete(b._id)} className="p-2 rounded-xl hover:bg-rose-50 text-rose-700">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminCustomOrders = () => {
  const { showToast } = useToast();
  const [customOrders, setCustomOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/admin/custom-orders');
    setCustomOrders(data.customOrders || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/admin/custom-orders/${id}`, { status });
    showToast('Custom order status updated');
    load();
  };

  if (loading) return <LoadingPetal />;

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl font-semibold text-espresso-900">Custom Flower Orders</h2>
      {customOrders.map((c) => (
        <div key={c._id} className="bg-cream-50 rounded-2xl border border-beige-200 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-serif text-xl font-semibold text-espresso-900">
              {c.arrangementType} — {c.size}
            </p>
            <p className="text-xs text-espresso-700">
              {c.customerName} ({c.customerPhone}) • {c.customerEmail}
            </p>
            <p className="text-xs text-espresso-600">
              Blooms: {c.selectedFlowers?.join(', ')} • Palette: {c.colorPalette} • Event: {formatDate(c.eventDate)}
            </p>
            {c.notes && <p className="text-xs italic text-rosegold-600">&ldquo;{c.notes}&rdquo;</p>}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-semibold text-espresso-900 text-sm">{formatPrice(c.estimatedPrice)}</span>
            <select
              value={c.status}
              onChange={(e) => updateStatus(c._id, e.target.value)}
              className="px-3 py-1.5 rounded-full border border-beige-300 bg-cream-100 text-xs font-medium"
            >
              {['requested', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled'].map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  );
};
