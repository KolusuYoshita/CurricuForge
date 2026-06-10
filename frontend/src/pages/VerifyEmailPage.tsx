import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle, XCircle, Loader } from 'lucide-react';
import { authService } from '../services';
import { useAuth } from '../contexts/AuthContext';

type Status = 'loading' | 'success' | 'error';

const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [status, setStatus] = useState<Status>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('No verification token found. Please check your email link.');
      return;
    }

    const verify = async () => {
      try {
        const res = await authService.verifyEmail(token);
        const { token: accessToken, refreshToken, user } = res.data;
        // Store tokens and mark as authenticated
        localStorage.setItem('token', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('lastActive', Date.now().toString());
        setStatus('success');
        setTimeout(() => navigate('/dashboard', { replace: true }), 2500);
      } catch (err: any) {
        setStatus('error');
        setMessage(err?.response?.data?.message || 'Invalid or expired verification link.');
      }
    };

    verify();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6"
      style={{ background: '#0d0f1a', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        .dot-grid {
          background-image: radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px);
          background-size: 30px 30px;
        }
        .form-enter { animation: fadeUp 0.6s ease-out forwards; }
        .pulse-ring { animation: pulse-ring 1.2s ease-out infinite; }
      `}</style>

      <div className="absolute inset-0 dot-grid pointer-events-none opacity-40" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-sm text-center form-enter">
        {/* Logo */}
        <Link to="/" className="inline-flex items-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
            <BookOpen size={16} className="text-white" />
          </div>
          <span className="text-white font-bold text-base">CurricuForge</span>
        </Link>

        {status === 'loading' && (
          <>
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="pulse-ring absolute inset-0 rounded-full border-2 border-violet-500/40" />
              <div className="w-20 h-20 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
                <Loader size={28} className="text-violet-400 animate-spin" />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-white mb-3">Verifying your email…</h2>
            <p className="text-white/40 text-sm">Please wait a moment.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="pulse-ring absolute inset-0 rounded-full border-2 border-emerald-500/40" />
              <div className="w-20 h-20 rounded-full bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle size={32} className="text-emerald-400" />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-white mb-3">Email verified!</h2>
            <p className="text-white/50 text-sm mb-6">Your account is now active. Redirecting you to the dashboard…</p>
            <div className="flex items-center justify-center gap-2 text-emerald-400 text-sm">
              <Loader size={14} className="animate-spin" />
              Redirecting…
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-600/20 border border-red-500/30 flex items-center justify-center">
              <XCircle size={32} className="text-red-400" />
            </div>
            <h2 className="text-2xl font-extrabold text-white mb-3">Verification failed</h2>
            <p className="text-white/50 text-sm mb-8">{message}</p>
            <div className="space-y-3">
              <Link to="/login"
                className="block w-full py-3.5 rounded-xl text-white font-bold text-sm text-center"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
                Back to Sign In
              </Link>
              <Link to="/register" className="block text-sm text-white/30 hover:text-white/60 transition-colors">
                Create a new account
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;
