import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Search } from 'lucide-react';
import api from '../../api/client';
import LoadingPetal from '../../components/LoadingPetal';
import PixabayPicker from '../../components/PixabayPicker';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  shortDescription: '',
  description: '',
  category: '',
  price: '',
  compareAtPrice: '',
  stock: 20,
  stemCount: '',
  occasions: '',
  flowerTypes: '',
  imageUrl: '/images/bouquet-roses.jpg',
  isBestSeller: false,
  isTrending: false,
  isFeatured: true,
  isCustomizable: false,
};

const AdminProducts = ({ inventoryMode = false }) => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.get('/products', { params: { limit: 100, includeInactive: 'true' } }),
        api.get('/categories', { params: { includeInactive: 'true' } }),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      category: p.category?._id || p.category || '',
      price: p.price ?? '',
      compareAtPrice: p.compareAtPrice ?? '',
      stock: p.stock ?? 0,
      stemCount: p.stemCount || '',
      occasions: (p.occasions || []).join(', '),
      flowerTypes: (p.flowerTypes || []).join(', '),
      imageUrl: p.images?.[0]?.url || '/images/bouquet-roses.jpg',
      isBestSeller: Boolean(p.isBestSeller),
      isTrending: Boolean(p.isTrending),
      isFeatured: Boolean(p.isFeatured),
      isCustomizable: Boolean(p.isCustomizable),
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      setUploading(true);
      const { data } = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
      showToast(`Image uploaded (${data.storage})`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: form.name,
        shortDescription: form.shortDescription,
        description: form.description,
        category: form.category,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        stock: Number(form.stock),
        stemCount: form.stemCount,
        occasions: form.occasions.split(',').map((s) => s.trim()).filter(Boolean),
        flowerTypes: form.flowerTypes.split(',').map((s) => s.trim()).filter(Boolean),
        images: [{ url: form.imageUrl, alt: form.name }],
        isBestSeller: form.isBestSeller,
        isTrending: form.isTrending,
        isFeatured: form.isFeatured,
        isCustomizable: form.isCustomizable,
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated!');
      } else {
        await api.post('/products', payload);
        showToast('New floral product added!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this floral product?')) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted', 'info');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const handleStockQuickAdjust = async (product, nextStock) => {
    const safeStock = Math.max(0, Number(nextStock) || 0);
    try {
      await api.put(`/products/${product._id}`, { stock: safeStock });
      setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, stock: safeStock } : p)));
      showToast(`Stock updated for ${product.name}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update stock', 'error');
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.category?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingPetal />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-espresso-900">
            {inventoryMode ? 'Inventory Control' : 'Products & Floral Catalog'}
          </h2>
          <p className="text-xs text-espresso-600">
            {inventoryMode
              ? 'Monitor stock levels and replenish popular bouquets & garlands.'
              : 'Create, edit, upload images, or curate photography from Pixabay.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-espresso-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter products..."
              className="pl-8 pr-4 py-2 rounded-full border border-beige-200 bg-cream-50 text-xs focus:outline-none"
            />
          </div>
          {!inventoryMode && (
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          )}
        </div>
      </div>

      <div className="bg-cream-50 rounded-3xl border border-beige-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-beige-200 text-espresso-600">
              <th className="py-3.5 px-5">Product</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {filtered.map((p) => (
              <tr key={p._id} className="hover:bg-cream-100/70">
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images?.[0]?.url || '/images/bouquet-roses.jpg'}
                      alt={p.name}
                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-espresso-900">{p.name}</p>
                      <p className="text-[11px] text-espresso-600">{p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-espresso-700">{p.category?.name}</td>
                <td className="py-3.5 px-4 font-semibold text-espresso-900">{formatPrice(p.price)}</td>
                <td className="py-3.5 px-4">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => handleStockQuickAdjust(p, p.stock - 1)}
                      className="w-6 h-6 rounded-full border border-beige-300 bg-cream-100 hover:bg-beige-100"
                    >
                      -
                    </button>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold ${
                        p.stock <= 8 ? 'bg-rose-50 text-rose-700' : 'bg-sage-50 text-sage-700'
                      }`}
                    >
                      {p.stock}
                    </span>
                    <button
                      onClick={() => handleStockQuickAdjust(p, p.stock + 5)}
                      className="w-6 h-6 rounded-full border border-beige-300 bg-cream-100 hover:bg-beige-100"
                    >
                      +5
                    </button>
                  </div>
                </td>
                <td className="py-3.5 px-5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="p-2 rounded-xl border border-beige-200 hover:bg-blush-50 text-espresso-800"
                      aria-label="Edit product"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-2 rounded-xl border border-beige-200 hover:bg-rose-50 text-rose-700"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[130] bg-espresso-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-cream-50 rounded-3xl border border-beige-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-beige-200">
              <h3 className="font-serif text-3xl font-semibold text-espresso-900">
                {editingId ? 'Edit Floral Product' : 'Add New Floral Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-full hover:bg-beige-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Compare-At Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.compareAtPrice}
                    onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Stock *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                  />
                </div>
              </div>

              <input
                type="text"
                placeholder="Short Editorial Summary"
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
              />

              <textarea
                rows={3}
                required
                placeholder="Full Botanical Description *"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Stem Count (e.g. 24 Stems)"
                  value={form.stemCount}
                  onChange={(e) => setForm({ ...form, stemCount: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                />
                <input
                  type="text"
                  placeholder="Occasions (comma-separated)"
                  value={form.occasions}
                  onChange={(e) => setForm({ ...form, occasions: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                />
                <input
                  type="text"
                  placeholder="Flower Types (comma-separated)"
                  value={form.flowerTypes}
                  onChange={(e) => setForm({ ...form, flowerTypes: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                />
              </div>

              {/* Image URL + File Upload + Pixabay Picker */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold">Product Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <img src={form.imageUrl} alt="Preview" className="w-16 h-16 rounded-xl object-cover border" />
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="Image URL"
                    className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rosegold-400 text-rosegold-700 text-xs font-semibold cursor-pointer hover:bg-blush-50">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                <PixabayPicker
                  selectedUrl={form.imageUrl}
                  onSelect={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs pt-2">
                {[
                  { key: 'isBestSeller', label: 'Best Seller' },
                  { key: 'isTrending', label: 'Trending' },
                  { key: 'isFeatured', label: 'Featured' },
                  { key: 'isCustomizable', label: 'Customizable' },
                ].map((flag) => (
                  <label key={flag.key} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[flag.key]}
                      onChange={(e) => setForm({ ...form, [flag.key]: e.target.checked })}
                      className="rounded text-rosegold-600"
                    />
                    <span>{flag.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-beige-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-beige-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
