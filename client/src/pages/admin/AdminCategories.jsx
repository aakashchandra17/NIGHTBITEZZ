import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/client';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('#A855F7');
  const [error, setError] = useState('');

  const load = () =>
    adminApi.get('/categories').then((res) => setCategories(res.data.categories || []));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminApi.post('/categories', {
        name,
        description,
        accentColor,
        sortOrder: categories.length + 1,
      });
      setName('');
      setDescription('');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category');
    }
  };

  const toggleActive = async (c) => {
    await adminApi.patch(`/categories/${c._id}`, { isActive: !c.isActive });
    await load();
  };

  const remove = async (id) => {
    setError('');
    try {
      await adminApi.delete(`/categories/${id}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot delete category');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-black text-2xl">CATEGORIES</h1>
        <p className="text-xs text-[#A7AEC2]">
          Inactive categories are hidden from customers automatically.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-[#101426] border border-white/10 p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs text-[#A7AEC2] mb-1">Category Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Energy Bars"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[#A7AEC2] mb-1">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Midnight boost snacks..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <input
            type="color"
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
            className="w-12 h-10 rounded-xl bg-[#050610] border border-white/10 cursor-pointer"
          />
          <button
            type="submit"
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#A855F7] text-white font-display font-bold text-xs tracking-wider flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            CREATE
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div
            key={c._id}
            className="rounded-2xl bg-[#101426] border border-white/10 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-base text-white">{c.name}</h3>
                <button
                  type="button"
                  onClick={() => toggleActive(c)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    c.isActive ? 'bg-[#00D9FF]/20 text-[#00D9FF]' : 'bg-white/10 text-[#A7AEC2]'
                  }`}
                >
                  {c.isActive ? 'ACTIVE' : 'HIDDEN'}
                </button>
              </div>
              <p className="text-xs text-[#A7AEC2] mt-1">{c.description}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
              <span className="text-[#A7AEC2]">slug: {c.slug}</span>
              <button
                type="button"
                onClick={() => remove(c._id)}
                className="text-[#FF36C9] hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
