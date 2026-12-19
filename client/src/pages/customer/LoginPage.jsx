import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Phone, Lock, Smartphone, ArrowRight, AlertCircle } from 'lucide-react';
import { customerApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import CyberWolf2D from '../../components/common/CyberWolf2D';

export default function LoginPage() {
  const { setSession, providers, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [mode, setMode] = useState('email'); // 'email' | 'phone' | 'otp'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otpPhone, setOtpPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Render official Google Identity Services button ONLY when GOOGLE_CLIENT_ID is configured
  useEffect(() => {
    if (!providers.googleEnabled || !providers.googleClientId || !googleBtnRef.current) return;

    const scriptId = 'google-gis-sdk';
    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: providers.googleClientId,
        callback: async (response) => {
          setError('');
          setLoading(true);
          try {
            const { data } = await customerApi.post('/auth/google', {
              credential: response.credential,
            });
            setSession(data.customer, data.token);
            navigate(from, { replace: true });
          } catch (err) {
            setError(err.response?.data?.message || 'Google login failed.');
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
  }, [providers.googleEnabled, providers.googleClientId, setSession, navigate, from]);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await customerApi.post('/auth/login', { identifier, password });
      setSession(data.customer, data.token);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const { data } = await customerApi.post('/auth/otp/send', { phone: otpPhone });
      setOtpSent(true);
      setInfo(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await customerApi.post('/auth/otp/verify', {
        phone: otpPhone,
        code: otpCode,
      });
      setSession(data.customer, data.token);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md glass-panel rounded-3xl p-7 sm:p-9 hud-corner space-y-6">
        <div className="text-center space-y-2">
          <CyberWolf2D className="w-16 h-16 mx-auto" showHalo />
          <h1 className="font-display font-black text-2xl tracking-wider">PLAYER LOGIN</h1>
          <p className="text-xs text-[#A7AEC2]">
            Sign in to save your hostel room, persist your cart, and drop COD orders.
          </p>
        </div>

        {/* Auth Method Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#050610] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode('email');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-heading font-semibold transition ${
              mode === 'email' ? 'bg-[#A855F7] text-white' : 'text-[#A7AEC2] hover:text-white'
            }`}
          >
            Email
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('phone');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-heading font-semibold transition ${
              mode === 'phone' ? 'bg-[#A855F7] text-white' : 'text-[#A7AEC2] hover:text-white'
            }`}
          >
            Phone + Pass
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('otp');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-heading font-semibold transition ${
              mode === 'otp' ? 'bg-[#00D9FF] text-[#050610] font-bold' : 'text-[#A7AEC2] hover:text-white'
            }`}
          >
            Phone + OTP
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="p-3 rounded-xl bg-[#00D9FF]/15 border border-[#00D9FF]/40 text-xs text-[#00D9FF]">
            {info}
          </div>
        )}

        {mode !== 'otp' ? (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                {mode === 'email' ? 'Email Address' : 'Phone Number'}
              </label>
              <div className="relative">
                {mode === 'email' ? (
                  <Mail className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                ) : (
                  <Phone className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                )}
                <input
                  type={mode === 'email' ? 'email' : 'tel'}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={mode === 'email' ? 'you@college.edu' : '+919876543210'}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-heading text-[#A7AEC2]">Password</label>
                <Link to="/forgot-password" className="text-xs text-[#00D9FF] hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#FF762E] hover:bg-[#ff8646] text-white font-display font-bold text-xs tracking-widest flex items-center justify-center gap-2 shadow-neon-orange transition"
            >
              <span>{loading ? 'AUTHENTICATING...' : 'LOGIN TO NIGHTBITEZZ'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {!providers.otpEnabled && (
              <div className="p-3 rounded-xl bg-[#101426] border border-[#A855F7]/30 text-xs text-[#A7AEC2]">
                SMS OTP requires <code className="text-[#00D9FF]">TWILIO_ACCOUNT_SID</code>,{' '}
                <code className="text-[#00D9FF]">TWILIO_AUTH_TOKEN</code>, and{' '}
                <code className="text-[#00D9FF]">TWILIO_FROM_NUMBER</code> on the server. Use
                Email or Phone + Password if SMS is not configured.
              </div>
            )}

            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                  Phone Number (with country code)
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    disabled={otpSent}
                    value={otpPhone}
                    onChange={(e) => setOtpPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
                  />
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
                    6-Digit OTP Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-4 py-3 rounded-xl bg-[#050610] border border-[#00D9FF]/50 outline-none text-center font-display text-lg tracking-[0.4em] text-white"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#00D9FF] hover:bg-[#33e1ff] text-[#050610] font-display font-bold text-xs tracking-widest transition"
              >
                {loading ? 'PROCESSING...' : otpSent ? 'VERIFY OTP & LOGIN' : 'SEND OTP'}
              </button>
            </form>
          </div>
        )}

        {/* Google Login */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          {providers.googleEnabled ? (
            <div className="flex justify-center" ref={googleBtnRef} />
          ) : (
            <div className="p-3 rounded-xl bg-[#050610]/80 border border-white/10 text-center text-[11px] text-[#A7AEC2]">
              Google Sign-In activates automatically when{' '}
              <code className="text-[#00D9FF]">GOOGLE_CLIENT_ID</code> is configured.
            </div>
          )}

          <p className="text-center text-xs text-[#A7AEC2]">
            New to NIGHTBITEZZ?{' '}
            <Link to="/register" className="text-[#00D9FF] font-semibold hover:underline">
              Create Player Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
