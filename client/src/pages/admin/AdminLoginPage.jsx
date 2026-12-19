import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Mail,
  Lock,
  User,
  KeyRound,
  AlertCircle,
  ArrowRight,
  Info,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminLoginPage() {
  const {
    loginAdmin,
    registerAdmin,
    loginAdminWithGoogle,
    adminProviders,
    isAdminAuthenticated,
  } = useAdminAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupKey, setSetupKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (isAdminAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAdminAuthenticated, navigate]);

  // If 0 admins exist, default to Create Admin Account tab
  useEffect(() => {
    if (adminProviders.adminCount === 0) {
      setTab('register');
    } else if (!adminProviders.canCreateAdmin && tab === 'register') {
      setTab('login');
    }
  }, [adminProviders.adminCount, adminProviders.canCreateAdmin, tab]);

  // Render Google Identity Services button when GOOGLE_CLIENT_ID is configured
  useEffect(() => {
    if (
      !adminProviders.googleEnabled ||
      !adminProviders.googleClientId ||
      !googleBtnRef.current
    ) {
      return;
    }

    const scriptId = 'google-gis-sdk';
    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: adminProviders.googleClientId,
        callback: async (response) => {
          setError('');
          setLoading(true);
          try {
            await loginAdminWithGoogle(response.credential);
            navigate('/admin/dashboard', { replace: true });
          } catch (err) {
            setError(
              err.response?.data?.message ||
                'Google login failed or max 4 admin accounts limit reached.'
            );
          } finally {
            setLoading(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'filled_black',
        size: 'large',
        width: 340,
      });
    };

    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogle;
      document.body.appendChild(script);
    } else {
      initGoogle();
    }
  }, [
    adminProviders.googleEnabled,
    adminProviders.googleClientId,
    loginAdminWithGoogle,
    navigate,
  ]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginAdmin(email, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerAdmin({
        name: name.trim(),
        email: email.trim(),
        password,
        setupKey,
      });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create admin account.');
    } finally {
      setLoading(false);
    }
  };

  const slotsUsed = adminProviders.adminCount ?? 0;
  const maxAdmins = adminProviders.maxAdmins ?? 4;

  return (
    <div className="min-h-screen bg-[#050610] cyber-grid flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 hud-corner space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#A855F7]/20 border border-[#A855F7] flex items-center justify-center shadow-neon-purple">
            <Shield className="w-7 h-7 text-[#00D9FF]" />
          </div>
          <p className="text-[11px] font-display tracking-[0.26em] text-[#A855F7] uppercase">
            RESTRICTED OPERATIONS CONSOLE
          </p>
          <h1 className="font-display font-black text-2xl text-white">NIGHTBITEZZ ADMIN</h1>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#050610] border border-[#00D9FF]/35 text-[11px] font-heading text-[#00D9FF]">
            <span>
              Admin Slots: {slotsUsed} / {maxAdmins} Used
            </span>
          </div>
        </div>

        {/* Sign In / Create Account Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#050610] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-2.5 rounded-lg text-xs font-heading font-semibold flex items-center justify-center gap-1.5 transition ${
              tab === 'login' ? 'bg-[#A855F7] text-white' : 'text-[#A7AEC2] hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Admin Sign In
          </button>
          <button
            type="button"
            disabled={!adminProviders.canCreateAdmin}
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`py-2.5 rounded-lg text-xs font-heading font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-45 disabled:cursor-not-allowed ${
              tab === 'register'
                ? 'bg-[#00D9FF] text-[#050610] font-bold'
                : 'text-[#A7AEC2] hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Create Account
          </button>
        </div>

        {!adminProviders.canCreateAdmin && (
          <div className="p-3 rounded-xl bg-[#101426] border border-[#A855F7]/30 text-xs text-[#A7AEC2] text-center">
            All {maxAdmins} admin slots are filled. Sign in with one of the {maxAdmins} admin
            accounts.
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@gmail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#A855F7] outline-none text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#A855F7] outline-none text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#00D9FF] text-white font-display font-bold text-xs tracking-widest flex items-center justify-center gap-2 shadow-neon-purple transition"
            >
              <span>{loading ? 'VERIFYING...' : 'ENTER COMMAND CENTER'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Admin Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@nightbite.in"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                Choose Admin Password (min 8 chars)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password for NIGHTBITEZZ Admin"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
                />
              </div>
            </div>

            {adminProviders.requiresSetupKey && (
              <div>
                <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                  Admin Setup Key
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={setupKey}
                    onChange={(e) => setSetupKey(e.target.value)}
                    placeholder="Enter ADMIN_SETUP_KEY"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !adminProviders.canCreateAdmin}
              className="w-full py-3.5 rounded-xl bg-[#FF762E] hover:bg-[#ff8646] text-white font-display font-bold text-xs tracking-widest flex items-center justify-center gap-2 shadow-neon-orange transition"
            >
              <span>{loading ? 'CREATING ACCOUNT...' : 'CREATE ADMIN & LOGIN'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Google Admin Sign-In Section */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          {adminProviders.googleEnabled ? (
            <div className="space-y-2">
              <div className="flex justify-center" ref={googleBtnRef} />
              <p className="text-[11px] text-center text-[#A7AEC2]">
                Sign in with Google (capped at {maxAdmins} admin accounts).
              </p>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-[#050610]/80 border border-white/10 text-[11px] text-[#A7AEC2] space-y-1">
              <p className="font-heading font-semibold text-white flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#00D9FF]" />
                Google Sign-In for Admins
              </p>
              <p>
                Add <code className="text-[#00D9FF]">GOOGLE_CLIENT_ID</code> in{' '}
                <code className="text-white">server/.env</code> to enable the Google Sign-In
                button here (restricted to max {maxAdmins} admins).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
