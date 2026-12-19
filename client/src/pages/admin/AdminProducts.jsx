import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import { adminApi } from '../../api/client';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: 40,
  compareAtPrice: '',
  category: '',
  imageUrl: '/snacks/snack.svg',
  modelPreset: 'snack',
  accentColor: '#00D9FF',
  stock: 20,
  lowStockThreshold: 5,
  isActive: true,
  isAvailable: true,
  isFeatured: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(false);
  const [error, setError] = useState('');

  const loadAll = async () => {
    const [pRes, cRes] = await Promise.all([
      adminApi.get('/products'),
      adminApi.get('/categories'),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data.categories || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
    });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice || '',
      category: p.category?._id || p.category || '',
      imageUrl: p.imageUrl || '/snacks/snack.svg',
      modelPreset: p.modelPreset || 'snack',
      accentColor: p.accentColor || '#00D9FF',
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold ?? 5,
      isActive: p.isActive,
      isAvailable: p.isAvailable,
      isFeatured: p.isFeatured,
    });
    setError('');
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await adminApi.post('/products/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, imageUrl: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold),
    };
    try {
      if (editingId) {
        await adminApi.patch(`/products/${editingId}`, payload);
      } else {
        await adminApi.post('/products', payload);
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    await adminApi.delete(`/products/${id}`);
    await loadAll();
  };

  const toggleFlag = async (p, field) => {
    await adminApi.patch(`/products/${p._id}`, { [field]: !p[field] });
    await loadAll();
  };

  const handleBootstrapCatalog = async () => {
    setBootstrapping(true);
    setError('');
    try {
      await adminApi.post('/bootstrap-catalog');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load default menu');
    } finally {
      setBootstrapping(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl">PRODUCTS MANAGEMENT</h1>
          <p className="text-xs text-[#A7AEC2]">
            Changes immediately reflect on the customer website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {products.length === 0 && (
            <button
              type="button"
              disabled={bootstrapping}
              onClick={handleBootstrapCatalog}
              className="px-4 py-2.5 rounded-xl bg-[#00D9FF] text-[#050610] font-display font-bold text-xs tracking-wider"
            >
              {bootstrapping ? 'LOADING MENU...' : 'LOAD INITIAL 34-SNACK MENU'}
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2.5 rounded-xl bg-[#FF762E] text-white font-display font-bold text-xs tracking-wider flex items-center gap-2 shadow-neon-orange"
          >
            <Plus className="w-4 h-4" />
            ADD PRODUCT
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-[#101426] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-[#A7AEC2] border-b border-white/10 bg-[#0B1020]">
            <tr>
              <th className="p-4">Snack</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Active</th>
              <th className="p-4">Available</th>
              <th className="p-4">Featured</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-white/[0.02]">
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={p.imageUrl || '/snacks/snack.svg'}
                    alt={p.name}
                    className="w-10 h-10 rounded-lg object-contain bg-[#050610] p-1 border border-white/10"
                  />
                  <div>
                    <p className="font-heading font-semibold text-white">{p.name}</p>
                    <p className="text-xs text-[#A7AEC2] line-clamp-1 max-w-xs">{p.description}</p>
                  </div>
                </td>
                <td className="p-4 text-xs text-[#00D9FF]">{p.category?.name}</td>
                <td className="p-4 font-bold">₹{p.price}</td>
                <td className="p-4">{p.stock}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleFlag(p, 'isActive')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      p.isActive ? 'bg-[#00D9FF]/20 text-[#00D9FF]' : 'bg-white/10 text-[#A7AEC2]'
                    }`}
                  >
                    {p.isActive ? 'ON' : 'OFF'}
                  </button>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleFlag(p, 'isAvailable')}
                    title="Click to toggle Available / Unavailable"
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                      p.isAvailable
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-[#FF36C9]/20 text-[#FF36C9] border border-[#FF36C9]/40'
                    }`}
                  >
                    {p.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
                  </button>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleFlag(p, 'isFeatured')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      p.isFeatured ? 'bg-[#A855F7]/25 text-[#A855F7]' : 'bg-white/10 text-[#A7AEC2]'
                    }`}
                  >
                    {p.isFeatured ? 'STAR' : 'STD'}
                  </button>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-2 rounded-lg bg-[#050610] border border-white/10 hover:border-[#00D9FF]"
                  >
                    <Pencil className="w-4 h-4 text-[#00D9FF]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="p-2 rounded-lg bg-[#050610] border border-white/10 hover:border-[#FF36C9]"
                  >
                    <Trash2 className="w-4 h-4 text-[#FF36C9]" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl glass-panel rounded-3xl p-6 sm:p-8 space-y-5 my-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">
                {editingId ? 'EDIT PRODUCT' : 'NEW SNACK PRODUCT'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-[#A7AEC2]" />
              </button>
            </div>

            {error && (
              <p className="p-3 rounded-xl bg-[#FF36C9]/15 text-xs text-[#FF36C9]">{error}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#A7AEC2] mb-1">Product Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7AEC2] mb-1">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A7AEC2] mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#A7AEC2] mb-1">Price (INR) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7AEC2] mb-1">Stock *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7AEC2] mb-1">3D Preset</label>
                  <select
                    value={form.modelPreset}
                    onChange={(e) => setForm({ ...form, modelPreset: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
                  >
                    <option value="chips">Chips</option>
                    <option value="chocolate">Chocolate</option>
                    <option value="biscuits">Biscuits</option>
                    <option value="noodles">Noodles</option>
                    <option value="drink">Drink</option>
                    <option value="snack">Loot Box</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A7AEC2] mb-1">
                  Image URL or Upload Image
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
                  />
                  <label className="px-4 py-2.5 rounded-xl bg-[#A855F7]/20 border border-[#A855F7] text-xs font-heading font-bold cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? '...' : 'Upload'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Active
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  />
                  Available
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FF762E] text-white font-display font-bold text-xs tracking-widest"
              >
                {editingId ? 'SAVE CHANGES' : 'CREATE PRODUCT'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
