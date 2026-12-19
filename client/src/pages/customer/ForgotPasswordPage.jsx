import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { customerApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPasswordPage() {
  const { providers } = useAuth();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setLoading(true);
    try {
      const { data } = await customerApi.post('/auth/forgot-password', { email });
      setStatus({ type: 'success', message: data.message });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Unable to process password recovery.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 hud-corner space-y-6">
        <div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-heading text-[#A7AEC2] hover:text-[#00D9FF] mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Login
          </Link>
          <h1 className="font-display font-black text-2xl">RECOVER PASSWORD</h1>
          <p className="text-xs text-[#A7AEC2] mt-1">
            Enter your registered email to receive password reset instructions.
          </p>
        </div>

        {!providers.smtpEnabled && (
          <div className="p-3 rounded-xl bg-[#101426] border border-[#A855F7]/30 text-xs text-[#A7AEC2]">
            Email delivery requires <code className="text-[#00D9FF]">SMTP_HOST</code>,{' '}
            <code className="text-[#00D9FF]">SMTP_USER</code>, and{' '}
            <code className="text-[#00D9FF]">SMTP_PASS</code> configured on the server.
          </div>
        )}

        {status.message && (
          <div
            className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
              status.type === 'success'
                ? 'bg-[#00D9FF]/15 border-[#00D9FF]/40 text-[#00D9FF]'
                : 'bg-[#FF36C9]/15 border-[#FF36C9]/40 text-[#FF36C9]'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/10 focus:border-[#00D9FF] outline-none text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#A855F7] hover:bg-[#b56bf9] text-white font-display font-bold text-xs tracking-widest transition"
          >
            {loading ? 'DISPATCHING...' : 'SEND RECOVERY LINK'}
          </button>
        </form>
      </div>
    </div>
  );
}
