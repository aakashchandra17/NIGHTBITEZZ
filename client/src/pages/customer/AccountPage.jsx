import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Save, CheckCircle2 } from 'lucide-react';
import { customerApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AccountPage() {
  const { customer, refreshSession, logout } = useAuth();
  const navigate = useNavigate();

  const [hostels, setHostels] = useState([]);
  const [name, setName] = useState(customer?.name || '');
  const [defaultHostel, setDefaultHostel] = useState(customer?.defaultHostel || '');
  const [defaultRoom, setDefaultRoom] = useState(customer?.defaultRoom || '');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    customerApi
      .get('/public/hostels')
      .then((res) => setHostels(res.data.hostels || []))
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await customerApi.patch('/auth/profile', {
        name: name.trim(),
        defaultHostel: defaultHostel || null,
        defaultRoom: defaultRoom.trim(),
      });
      await refreshSession();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="glass-panel rounded-3xl p-7 sm:p-9 hud-corner space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#A855F7]/20 border border-[#A855F7] flex items-center justify-center">
                <User className="w-6 h-6 text-[#00D9FF]" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl">{customer?.name}</h1>
                <p className="text-xs text-[#A7AEC2]">
                  {customer?.email || customer?.phone} • Role: Player
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs font-display font-bold text-[#FF36C9] flex items-center gap-1.5 hover:bg-[#FF36C9]/25 transition"
            >
              <LogOut className="w-4 h-4" />
              LOGOUT
            </button>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-[#00D9FF]/15 border border-[#00D9FF]/40 text-xs text-[#00D9FF] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Profile & hostel preferences saved!
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Player Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Default Hostel / Block
              </label>
              <select
                value={defaultHostel}
                onChange={(e) => setDefaultHostel(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
              >
                <option value="">-- Select Default Hostel --</option>
                {hostels.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name} {h.block ? `(${h.block})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Default Room Number
              </label>
              <input
                type="text"
                value={defaultRoom}
                onChange={(e) => setDefaultRoom(e.target.value)}
                placeholder="e.g. 204"
                className="w-full px-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#00D9FF] text-white font-display font-bold text-xs tracking-widest flex items-center gap-2 shadow-neon-purple"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'SAVING...' : 'SAVE PREFERENCES'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
