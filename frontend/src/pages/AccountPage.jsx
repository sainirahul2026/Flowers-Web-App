import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Package, Heart, Sparkles } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatters';

const AccountPage = () => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [customRequests, setCustomRequests] = useState([]);

  useEffect(() => {
    api
      .get('/custom-orders/my-requests')
      .then(({ data }) => setCustomRequests(data.customOrders || []))
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { data } = await api.put('/auth/profile', { name, phone });
      updateUserState(data.user);
      showToast('Profile updated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
          Patron Atelier Account
        </span>
        <h1 className="font-serif text-4xl font-semibold text-espresso-900 mt-1">
          Welcome, {user?.name}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/orders"
          className="p-5 rounded-2xl bg-cream-50 border border-beige-200 hover:shadow-luxury transition-all flex items-center gap-3.5"
        >
          <Package className="w-6 h-6 text-rosegold-500" />
          <div>
            <p className="font-serif text-xl font-semibold text-espresso-900">Orders &amp; Tracking</p>
            <p className="text-xs text-espresso-600">View live status &amp; invoices</p>
          </div>
        </Link>
        <Link
          to="/wishlist"
          className="p-5 rounded-2xl bg-cream-50 border border-beige-200 hover:shadow-luxury transition-all flex items-center gap-3.5"
        >
          <Heart className="w-6 h-6 text-rosegold-500" />
          <div>
            <p className="font-serif text-xl font-semibold text-espresso-900">Saved Wishlist</p>
            <p className="text-xs text-espresso-600">Your curated blooms</p>
          </div>
        </Link>
        <Link
          to="/customize"
          className="p-5 rounded-2xl bg-cream-50 border border-beige-200 hover:shadow-luxury transition-all flex items-center gap-3.5"
        >
          <Sparkles className="w-6 h-6 text-rosegold-500" />
          <div>
            <p className="font-serif text-xl font-semibold text-espresso-900">Custom Studio</p>
            <p className="text-xs text-espresso-600">Design bespoke florals</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-rosegold-500" />
            <h2 className="font-serif text-2xl font-semibold text-espresso-900">Personal Details</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso-700 mb-1">Email</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-beige-100 text-xs text-espresso-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso-700 mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-wider"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="lg:col-span-6 bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-espresso-900">My Bespoke Requests</h2>
          {customRequests.length === 0 ? (
            <p className="text-xs text-espresso-600">No bespoke requests submitted yet.</p>
          ) : (
            customRequests.map((req) => (
              <div key={req._id} className="p-3.5 rounded-2xl bg-cream-100 border border-beige-200 text-xs space-y-1">
                <div className="flex justify-between font-semibold text-espresso-900">
                  <span>{req.arrangementType} ({req.size})</span>
                  <span className="uppercase text-rosegold-600">{req.status}</span>
                </div>
                <p className="text-espresso-600">
                  {req.colorPalette} • Event: {formatDate(req.eventDate)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
