import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/client';

export default function AdminOffers() {
  const [offers, setOffers] = useState([]);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badgeText, setBadgeText] = useState('MIDNIGHT DROP');
  const [discountNote, setDiscountNote] = useState('');

  const load = () => adminApi.get('/offers').then((res) => setOffers(res.data.offers || []));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await adminApi.post('/offers', { title, subtitle, badgeText, discountNote });
    setTitle('');
    setSubtitle('');
    setDiscountNote('');
    await load();
  };

  const toggleActive = async (o) => {
    await adminApi.patch(`/offers/${o._id}`, { isActive: !o.isActive });
    await load();
  };

  const remove = async (id) => {
    await adminApi.delete(`/offers/${id}`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-black text-2xl">PROMOTIONAL OFFERS</h1>
        <p className="text-xs text-[#A7AEC2]">
          Active offers appear in the Midnight Promotional Section on the homepage.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-[#101426] border border-white/10 p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Offer Title (e.g. EXAM NIGHT FUEL)"
          className="px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
        />
        <input
          value={badgeText}
          onChange={(e) => setBadgeText(e.target.value)}
          placeholder="Badge Text"
          className="px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
        />
        <input
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Offer Subtitle / Description"
          className="px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
        />
        <div className="flex gap-2">
          <input
            value={discountNote}
            onChange={(e) => setDiscountNote(e.target.value)}
            placeholder="Highlight (e.g. ZERO FEE)"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#A855F7] text-white font-display font-bold text-xs tracking-wider flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            ADD
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((o) => (
          <div
            key={o._id}
            className="rounded-2xl bg-[#101426] border border-white/10 p-5 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-display text-[#00D9FF]">{o.badgeText}</span>
                <button
                  type="button"
                  onClick={() => toggleActive(o)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    o.isActive ? 'bg-[#00D9FF]/20 text-[#00D9FF]' : 'bg-white/10 text-[#A7AEC2]'
                  }`}
                >
                  {o.isActive ? 'LIVE' : 'PAUSED'}
                </button>
              </div>
              <h3 className="font-display font-bold text-lg mt-2">{o.title}</h3>
              <p className="text-xs text-[#A7AEC2] mt-1">{o.subtitle}</p>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-white/10 text-xs">
              <span className="text-[#FF762E]">{o.discountNote}</span>
              <button
                type="button"
                onClick={() => remove(o._id)}
                className="text-[#FF36C9] flex items-center gap-1"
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
