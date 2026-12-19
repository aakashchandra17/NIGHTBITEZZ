import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2, Clock, ShieldPlus, UserCheck, UserX, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/client';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminSettings() {
  const [form, setForm] = useState({
    openTime: '22:00',
    closeTime: '03:00',
    timezone: 'Asia/Kolkata',
    manualOverride: 'AUTO',
    closedMessage: '',
    contactEmail: '',
    contactPhone: '',
    supportHandle: '',
    deliveryNote: '',
    codNote: '',
  });
  const { admin: currentAdmin } = useAdminAuth();
  const [liveStatus, setLiveStatus] = useState(null);
  const [saved, setSaved] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [adminErr, setAdminErr] = useState('');

  const loadAdmins = async () => {
    try {
      const { data } = await adminApi.get('/admins');
      setAdmins(data.admins || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    adminApi.get('/settings').then((res) => {
      setForm(res.data.settings);
      setLiveStatus(res.data.status);
    });
    loadAdmins();
  }, []);

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    setAdminMsg('');
    setAdminErr('');
    try {
      await adminApi.post('/admins', {
        name: newAdminName.trim(),
        email: newAdminEmail.trim(),
        password: newAdminPassword.trim() || '',
      });
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminPassword('');
      setAdminMsg('Authorized admin account added. They can now sign in via Google or password.');
      await loadAdmins();
    } catch (err) {
      setAdminErr(err.response?.data?.message || 'Failed to add admin.');
    }
  };

  const toggleAdminStatus = async (a) => {
    setAdminErr('');
    try {
      await adminApi.patch(`/admins/${a._id}`, { isActive: !a.isActive });
      await loadAdmins();
    } catch (err) {
      setAdminErr(err.response?.data?.message || 'Could not update admin status.');
    }
  };

  const removeAdmin = async (a) => {
    if (!window.confirm(`Remove admin access for ${a.email}?`)) return;
    setAdminErr('');
    try {
      await adminApi.delete(`/admins/${a._id}`);
      await loadAdmins();
    } catch (err) {
      setAdminErr(err.response?.data?.message || 'Could not remove admin.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    const { data } = await adminApi.patch('/settings', {
      openTime: form.openTime,
      closeTime: form.closeTime,
      timezone: form.timezone,
      manualOverride: form.manualOverride,
      closedMessage: form.closedMessage,
      contactEmail: form.contactEmail,
      contactPhone: form.contactPhone,
      supportHandle: form.supportHandle,
      deliveryNote: form.deliveryNote,
      codNote: form.codNote,
    });
    setForm(data.settings);
    setLiveStatus(data.status);
    setSaved(true);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display font-black text-2xl">STORE SETTINGS</h1>
        <p className="text-xs text-[#A7AEC2]">
          Configure overnight operating hours (default 10:00 PM – 3:00 AM IST), manual overrides,
          and footer contact details.
        </p>
      </div>

      {liveStatus && (
        <div className="p-4 rounded-2xl bg-[#101426] border border-[#00D9FF]/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm">
            <Clock className="w-5 h-5 text-[#00D9FF]" />
            <span>
              Server Time ({liveStatus.timezone}): <strong>{liveStatus.currentTimeFormatted}</strong>
            </span>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-display font-bold ${
              liveStatus.isOpen
                ? 'bg-[#00D9FF]/20 text-[#00D9FF]'
                : 'bg-[#FF36C9]/20 text-[#FF36C9]'
            }`}
          >
            {liveStatus.isOpen ? 'CURRENTLY OPEN' : 'CURRENTLY CLOSED'}
          </span>
        </div>
      )}

      {saved && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Store settings updated successfully!
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-[#101426] border border-white/10 p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#A7AEC2] mb-1">Open Time (24h HH:MM)</label>
            <input
              type="time"
              value={form.openTime}
              onChange={(e) => setForm({ ...form, openTime: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A7AEC2] mb-1">Close Time (24h HH:MM)</label>
            <input
              type="time"
              value={form.closeTime}
              onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A7AEC2] mb-1">Timezone</label>
            <input
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#A7AEC2] mb-1">Store Status Override</label>
          <select
            value={form.manualOverride}
            onChange={(e) => setForm({ ...form, manualOverride: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          >
            <option value="AUTO">Automatic Schedule (Open 10 PM – Close 3 AM)</option>
            <option value="FORCE_OPEN">Manual Override: Force Open</option>
            <option value="FORCE_CLOSED">Manual Override: Force Closed</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#A7AEC2] mb-1">Closed Status Message</label>
          <input
            value={form.closedMessage}
            onChange={(e) => setForm({ ...form, closedMessage: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#A7AEC2] mb-1">Contact Email</label>
            <input
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A7AEC2] mb-1">Contact Phone</label>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A7AEC2] mb-1">Support Handle</label>
            <input
              value={form.supportHandle}
              onChange={(e) => setForm({ ...form, supportHandle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-[#FF762E] text-white font-display font-bold text-xs tracking-widest flex items-center gap-2 shadow-neon-orange"
        >
          <Save className="w-4 h-4" />
          SAVE STORE SETTINGS
        </button>
      </form>

      {/* Authorized Admin Accounts Management */}
      <div className="rounded-2xl bg-[#101426] border border-white/10 p-6 space-y-5">
        <div>
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <ShieldPlus className="w-5 h-5 text-[#00D9FF]" />
            AUTHORIZED ADMIN TEAM
          </h2>
          <p className="text-xs text-[#A7AEC2] mt-1">
            Add admin emails so team members can sign in via Google Sign-In (leave password blank)
            or with an email &amp; password. Public admin registration is always disabled.
          </p>
        </div>

        {adminMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-300">
            {adminMsg}
          </div>
        )}
        {adminErr && (
          <div className="p-3 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9]">
            {adminErr}
          </div>
        )}

        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            minLength={2}
            value={newAdminName}
            onChange={(e) => setNewAdminName(e.target.value)}
            placeholder="Admin Name"
            className="px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
          <input
            type="email"
            required
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder="colleague@gmail.com"
            className="px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
          <input
            type="password"
            minLength={8}
            value={newAdminPassword}
            onChange={(e) => setNewAdminPassword(e.target.value)}
            placeholder="Password (optional for Google)"
            className="px-3.5 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
          <button
            type="submit"
            className="py-2.5 px-4 rounded-xl bg-[#A855F7] text-white font-display font-bold text-xs tracking-wider"
          >
            AUTHORIZE ADMIN
          </button>
        </form>

        <div className="divide-y divide-white/10">
          {admins.map((a) => (
            <div key={a._id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-heading font-semibold text-sm text-white">
                  {a.name}{' '}
                  {currentAdmin?.id === a._id && (
                    <span className="text-[11px] text-[#00D9FF]">(You)</span>
                  )}
                </p>
                <p className="text-xs text-[#A7AEC2]">
                  {a.email} • {a.hasGoogleLinked ? 'Google Linked' : 'Email / Invited'}
                </p>
              </div>
              {currentAdmin?.id !== a._id && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleAdminStatus(a)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-heading font-bold flex items-center gap-1.5 ${
                      a.isActive
                        ? 'bg-[#FF36C9]/15 text-[#FF36C9] border border-[#FF36C9]/40'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/40'
                    }`}
                  >
                    {a.isActive ? (
                      <>
                        <UserX className="w-3.5 h-3.5" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        Activate
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeAdmin(a)}
                    className="p-1.5 rounded-xl bg-[#050610] border border-white/10 hover:border-[#FF36C9] text-[#FF36C9]"
                    title="Remove admin"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
