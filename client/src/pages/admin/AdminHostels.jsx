import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/client';

export default function AdminHostels() {
  const [hostels, setHostels] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = () => adminApi.get('/hostels').then((res) => setHostels(res.data.hostels || []));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminApi.post('/hostels', { name: name.trim() });
      setName('');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add hostel');
    }
  };

  const toggleActive = async (h) => {
    await adminApi.patch(`/hostels/${h._id}`, { isActive: !h.isActive });
    await load();
  };

  const remove = async (id) => {
    await adminApi.delete(`/hostels/${id}`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-black text-2xl">HOSTEL MANAGEMENT</h1>
        <p className="text-xs text-[#A7AEC2]">
          Only active hostels configured here appear in the customer checkout selector.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#FF36C9]/15 text-xs text-[#FF36C9]">{error}</div>
      )}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-[#101426] border border-white/10 p-5 flex flex-col sm:flex-row gap-3"
      >
        <input
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter Hostel Name (e.g. Hostel 1 / Aryabhatta Hostel)"
          className="flex-1 px-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
        />
        <button
          type="submit"
          className="py-3 px-6 rounded-xl bg-[#00D9FF] text-[#050610] font-display font-bold text-xs tracking-wider flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          ADD HOSTEL
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {hostels.map((h) => (
          <div
            key={h._id}
            className="rounded-2xl bg-[#101426] border border-white/10 p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-heading font-bold text-base text-white">{h.name}</h3>
              <button
                type="button"
                onClick={() => toggleActive(h)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                  h.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-[#A7AEC2]'
                }`}
              >
                {h.isActive ? 'ACTIVE' : 'DISABLED'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => remove(h._id)}
              className="text-xs text-[#FF36C9] flex items-center gap-1 self-end"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
