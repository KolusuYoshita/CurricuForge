import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookOpen, Eye, EyeOff, ArrowRight, Sparkles, GraduationCap, Brain, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: object) => void;
          renderButton: (el: HTMLElement, config: object) => void;
        };
      };
    };
  }
}

const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const initGoogle = useCallback(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google) return;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response: { credential: string }) => {
        setGoogleLoading(true);
        try {
          await loginWithGoogle(response.credential);
          navigate('/dashboard', { replace: true });
        } catch (err: any) {
          toast.error(err?.response?.data?.message || 'Google sign-in failed.');
        } finally {
          setGoogleLoading(false);
        }
      },
    });
    const btn = document.getElementById('google-signin-btn');
    if (btn) {
      window.google.accounts.id.renderButton(btn, {
        type: 'standard', size: 'large', theme: 'filled_black',
        text: 'continue_with', shape: 'rectangular', width: '400',
      });
    }
  }, [loginWithGoogle, navigate]);

  useEffect(() => {
    if (window.google) { initGoogle(); return; }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [initGoogle]);

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Login failed. Check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{STYLES}</style>

      {/* ── Left Decorative Panel ── */}
      <div className="hidden lg:flex lg:w-[45%] auth-gradient relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 dot-grid pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-violet-600/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/15 rounded-full blur-[80px] pointer-events-none" />
        {[
          { icon: <GraduationCap size={32} />, top: '18%', left: '10%', delay: '0s',   color: 'rgba(167,139,250,0.4)' },
          { icon: <Brain size={28} />,         top: '55%', left: '75%', delay: '1.5s', color: 'rgba(96,165,250,0.35)' },
          { icon: <Zap size={24} />,           top: '75%', left: '15%', delay: '0.8s', color: 'rgba(52,211,153,0.35)' },
          { icon: <Sparkles size={26} />,      top: '30%', left: '70%', delay: '2s',   color: 'rgba(251,191,36,0.3)' },
        ].map((f, i) => (
          <div key={i} className="float-icon absolute pointer-events-none select-none"
            style={{ top: f.top, left: f.left, color: f.color, animationDelay: f.delay }}>
            {f.icon}
          </div>
        ))}
        <Link to="/" className="relative flex items-center gap-3 w-fit">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
            <BookOpen size={18} className="text-white" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">CurricuForge</span>
        </Link>
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white/70 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <Sparkles size={11} className="text-yellow-300" /> AI-Powered Curriculum Design
          </div>
          <h2 className="text-4xl font-extrabold text-white leading-tight mb-4 tracking-tight">
            Design world-class<br /><span className="shimmer-text">curricula in minutes</span>
          </h2>
          <p className="text-white/50 text-[15px] leading-relaxed max-w-sm">
            Join thousands of educators creating complete, industry-aligned programs with AI.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[{ val: '10K+', label: 'Curricula' }, { val: '500+', label: 'Institutions' }, { val: '98%', label: 'Satisfaction' }].map((s) => (
              <div key={s.val} className="glass-card rounded-xl p-3 text-center">
                <div className="text-xl font-extrabold text-white">{s.val}</div>
                <div className="text-[11px] text-white/40 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative glass-card rounded-2xl p-5">
          <p className="text-white/60 text-sm leading-relaxed italic">"CurricuForge cut our curriculum planning time from weeks to minutes."</p>
          <p className="text-white/40 text-xs mt-2">— Academic Director, Top University</p>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative overflow-hidden" style={{ background: '#0d0f1a' }}>
        <div className="absolute inset-0 dot-grid pointer-events-none opacity-50" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative w-full max-w-md form-enter">
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm transition-colors">
              <ArrowRight size={14} className="rotate-180" /> Back to Home
            </Link>
            <div className="lg:hidden">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                  <BookOpen size={14} className="text-white" />
                </div>
                <span className="text-white font-bold text-sm">CurricuForge</span>
              </Link>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Welcome back</h1>
            <p className="text-white/40 text-[15px]">Sign in to continue designing great curricula</p>
          </div>

          {/* Google Button */}
          <div className="mb-5">
            <div id="google-signin-btn" className="w-full" style={{ colorScheme: 'dark' }} />
            {googleLoading && (
              <div className="mt-2 text-center text-white/40 text-sm flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Signing in with Google…
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 mb-5">
            <div className="flex-1 h-px bg-white/[0.07]" />
            <span className="text-white/25 text-xs">OR CONTINUE WITH EMAIL</span>
            <div className="flex-1 h-px bg-white/[0.07]" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-[13px] font-semibold text-white/60 mb-2 uppercase tracking-wider">Email Address</label>
              <input type="email" {...register('email')} className="input-field w-full px-4 py-3.5 rounded-xl text-sm" placeholder="you@university.edu" />
              {errors.email && <p className="text-red-400 text-xs mt-1.5">⚠ {errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[13px] font-semibold text-white/60 uppercase tracking-wider">Password</label>
                <Link to="/forgot-password" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">Forgot password?</Link>
              </div>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} {...register('password')} className="input-field w-full px-4 py-3.5 rounded-xl text-sm pr-12" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5">⚠ {errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting}
              className="submit-btn w-full py-4 rounded-xl text-white font-bold text-[15px] flex items-center justify-center gap-2">
              {isSubmitting
                ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Signing in…</>
                : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-white/[0.07]" />
            <span className="text-white/25 text-xs">OR</span>
            <div className="flex-1 h-px bg-white/[0.07]" />
          </div>

          <p className="text-center text-sm text-white/35">
            Don't have an account?{' '}
            <Link to="/register" className="text-violet-400 font-semibold hover:text-violet-300 transition-colors">Create one free →</Link>
          </p>
          <p className="text-center text-xs text-white/20 mt-8">© {new Date().getFullYear()} CurricuForge. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

const STYLES = `
  @keyframes gradientShift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  @keyframes floatY {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50%       { transform: translateY(-20px) rotate(4deg); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
  .auth-gradient {
    background: linear-gradient(-45deg, #1e1b4b, #2d1b69, #1e3a8a, #0f172a);
    background-size: 400% 400%;
    animation: gradientShift 10s ease infinite;
  }
  .float-icon { animation: floatY 6s ease-in-out infinite; }
  .form-enter { animation: fadeUp 0.6s ease-out forwards; }
  .input-field {
    background: rgba(255,255,255,0.05);
    border: 1.5px solid rgba(255,255,255,0.1);
    color: white;
    transition: all 0.2s ease;
  }
  .input-field:focus {
    background: rgba(255,255,255,0.08);
    border-color: rgba(139,92,246,0.7);
    box-shadow: 0 0 0 3px rgba(139,92,246,0.15);
    outline: none;
  }
  .input-field::placeholder { color: rgba(255,255,255,0.3); }
  .submit-btn {
    background: linear-gradient(135deg, #7c3aed, #4f46e5);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  .submit-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.15), transparent);
    opacity: 0;
    transition: opacity 0.3s;
  }
  .submit-btn:hover::before { opacity: 1; }
  .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(124,58,237,0.5); }
  .dot-grid {
    background-image: radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px);
    background-size: 30px 30px;
  }
  .shimmer-text {
    background: linear-gradient(90deg, #a78bfa, #c4b5fd, #818cf8, #a78bfa);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: shimmer 4s linear infinite;
  }
  .glass-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    backdrop-filter: blur(8px);
  }
  #google-signin-btn > div { width: 100% !important; }
  #google-signin-btn iframe { width: 100% !important; }
`;

export default LoginPage;
