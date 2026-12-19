import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { customerApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import CyberWolf2D from '../../components/common/CyberWolf2D';

export default function RegisterPage() {
  const { setSession, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() && !phone.trim()) {
      setError('Please enter at least an email address or a phone number.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await customerApi.post('/auth/register', {
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        password,
      });
      setSession(data.customer, data.token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md glass-panel rounded-3xl p-7 sm:p-9 hud-corner space-y-6">
        <div className="text-center space-y-2">
          <CyberWolf2D className="w-16 h-16 mx-auto" showHalo />
          <h1 className="font-display font-black text-2xl tracking-wider">JOIN NIGHTBITEZZ</h1>
          <p className="text-xs text-[#A7AEC2]">
            Create your hostel snack account in seconds.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
              Email Address (optional if phone provided)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
              Phone Number (optional if email provided)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919876543210"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-heading text-[#A7AEC2] mb-1.5">
              Password (min 8 characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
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
            <span>{loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#A7AEC2]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#00D9FF] font-semibold hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
