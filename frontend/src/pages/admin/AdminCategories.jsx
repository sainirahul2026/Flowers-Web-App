import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import api from '../../api/client';
import LoadingPetal from '../../components/LoadingPetal';
import { useToast } from '../../context/ToastContext';

const AdminCategories = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/fresh-flowers.jpg');
  const [editingId, setEditingId] = useState(null);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/categories', { params: { includeInactive: 'true' } });
      setCategories(data.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name, description, image });
        showToast('Category updated!');
      } else {
        await api.post('/categories', { name, description, image });
        showToast('Category added!');
      }
      setName('');
      setDescription('');
      setEditingId(null);
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted', 'info');
      loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Cannot delete category', 'error');
    }
  };

  if (loading) return <LoadingPetal />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-4 h-fit"
      >
        <h2 className="font-serif text-2xl font-semibold text-espresso-900">
          {editingId ? 'Edit Category' : 'Add Category'}
        </h2>
        <input
          type="text"
          required
          placeholder="Category Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        />
        <textarea
          rows={3}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        />
        <input
          type="text"
          placeholder="Image URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> {editingId ? 'Update' : 'Create Category'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDescription('');
              }}
              className="px-4 py-2.5 rounded-full border border-beige-300 text-xs"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="bg-cream-50 rounded-2xl border border-beige-200 p-4 flex items-center gap-4"
          >
            <img
              src={cat.image || '/images/fresh-flowers.jpg'}
              alt={cat.name}
              className="w-16 h-16 rounded-xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-serif text-lg font-semibold text-espresso-900 truncate">{cat.name}</p>
              <p className="text-[11px] text-espresso-600 line-clamp-2">{cat.description}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => {
                  setEditingId(cat._id);
                  setName(cat.name);
                  setDescription(cat.description || '');
                  setImage(cat.image || '/images/fresh-flowers.jpg');
                }}
                className="p-1.5 rounded-lg border border-beige-200 hover:bg-blush-50"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDelete(cat._id)}
                className="p-1.5 rounded-lg border border-beige-200 hover:bg-rose-50 text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCategories;
