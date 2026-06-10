import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen, Zap, Target, BarChart3, Award, CheckCircle, ArrowRight,
  FolderOpen, Download, ChevronDown, Menu, X, Users, Brain, Layers,
  GraduationCap, FileText, Sparkles, Star, BookMarked, Microscope,
  FlaskConical, Atom, Calculator, Globe2, PenTool, Lightbulb
} from 'lucide-react';

/* ─────────────────── DATA ─────────────────── */

const NAV_LINKS = [
  { label: 'Features',     id: 'features' },
  { label: 'How It Works', id: 'how-it-works' },
  { label: 'FAQ',          id: 'faq' },
];

const FEATURES = [
  { icon: <Zap size={20} />,       color: 'text-violet-600', bg: 'bg-violet-100', border: 'border-violet-200', glow: 'group-hover:shadow-violet-100',  title: 'AI-Powered Generation',   desc: 'Generate complete, structured curricula in seconds using Gemini 2.5 Flash — detailed and industry-aligned.' },
  { icon: <Target size={20} />,    color: 'text-sky-600',    bg: 'bg-sky-100',    border: 'border-sky-200',    glow: 'group-hover:shadow-sky-100',     title: "Bloom's Taxonomy",        desc: "Auto-generate measurable learning outcomes across all six cognitive levels, mapped to course objectives." },
  { icon: <BarChart3 size={20} />, color: 'text-emerald-600',bg: 'bg-emerald-100',border: 'border-emerald-200',glow: 'group-hover:shadow-emerald-100', title: 'Industry Alignment',      desc: 'Map every course to real-world job roles, current skill demands, salary benchmarks, and industry trends.' },
  { icon: <Award size={20} />,     color: 'text-amber-600',  bg: 'bg-amber-100',  border: 'border-amber-200',  glow: 'group-hover:shadow-amber-100',   title: 'Smart Assessments',       desc: 'Create MCQs, assignments, rubrics, mid-term, and final exam structures tailored automatically.' },
  { icon: <FolderOpen size={20} />,color: 'text-rose-600',   bg: 'bg-rose-100',   border: 'border-rose-200',   glow: 'group-hover:shadow-rose-100',    title: 'Project Recommendations', desc: 'Get mini, major, and capstone project ideas custom-fitted to the course domain, level, and duration.' },
  { icon: <Download size={20} />,  color: 'text-indigo-600', bg: 'bg-indigo-100', border: 'border-indigo-200', glow: 'group-hover:shadow-indigo-100',  title: 'One-Click Export',        desc: 'Export polished PDF and DOCX documents with professional formatting, instantly ready for institutional use.' },
];

const STEPS = [
  { n: '01', icon: <GraduationCap size={24} />, color: 'from-violet-500 to-purple-600',  title: 'Enter Course Details',      desc: 'Provide course name, domain, skill level, duration, and target audience.' },
  { n: '02', icon: <Brain size={24} />,         color: 'from-sky-500 to-cyan-600',       title: 'AI Generates Curriculum',   desc: 'Gemini AI builds a complete curriculum with weekly topics, outcomes, and assessments.' },
  { n: '03', icon: <Layers size={24} />,        color: 'from-emerald-500 to-teal-600',   title: 'Customize & Refine',        desc: 'Edit every section, adjust timelines, and tailor content to your needs.' },
  { n: '04', icon: <FileText size={24} />,      color: 'from-orange-500 to-amber-600',   title: 'Export & Publish',          desc: 'Download as PDF or DOCX — professional, accreditation-ready documents.' },
];

const STATS = [
  { val: '10,000+', label: 'Curricula Generated', icon: <BookOpen size={22} />,  color: 'from-violet-500 to-purple-600' },
  { val: '500+',    label: 'Institutions',         icon: <Users size={22} />,    color: 'from-sky-500 to-blue-600' },
  { val: '98%',     label: 'Satisfaction Rate',    icon: <Star size={22} />,     color: 'from-emerald-500 to-teal-600' },
  { val: '<30s',    label: 'Generation Time',      icon: <Zap size={22} />,      color: 'from-orange-500 to-amber-600' },
];

const FAQS = [
  { q: 'How accurate is the AI-generated curriculum?', a: "CurricuForge uses Google Gemini 2.5 Flash. Generated curricula are structured against industry standards and Bloom's Taxonomy." },
  { q: 'Can I customize the generated curriculum?', a: 'Absolutely. Every section is fully editable — topics, timelines, objectives, assessments, and more.' },
  { q: 'What export formats are supported?', a: 'PDF and DOCX exports with professional formatting, suitable for accreditation and institutional use.' },
  { q: 'Is my data secure?', a: 'Yes. JWT authentication, bcrypt password hashing, and secure cloud storage. Your data is private by default.' },
  { q: 'Is CurricuForge free?', a: 'Yes — completely free to get started. No credit card required.' },
];

const SIDEBAR = [
  { label: 'Course Overview', icon: '📋', active: false },
  { label: 'Semester 1',      icon: '📚', active: true },
  { label: 'Semester 2',      icon: '📚', active: false },
  { label: 'Semester 3',      icon: '📚', active: false },
  { label: 'Learning Outcomes',icon: '🎯', active: false },
  { label: 'Assessments',     icon: '📝', active: false },
  { label: 'Projects',        icon: '🚀', active: false },
  { label: 'Career Paths',    icon: '🗺️', active: false },
  { label: 'Industry Align',  icon: '🏭', active: false },
];

const SEMESTERS = [
  { label: 'Semester 1', tag: 'bg-violet-100 text-violet-700', light: 'bg-violet-50 border-violet-200', topics: ['Programming Fundamentals', 'Math for AI', 'Data Structures'] },
  { label: 'Semester 2', tag: 'bg-sky-100 text-sky-700',       light: 'bg-sky-50 border-sky-200',       topics: ['Database Systems', 'Statistics', 'Python for AI'] },
  { label: 'Semester 3', tag: 'bg-emerald-100 text-emerald-700',light: 'bg-emerald-50 border-emerald-200',topics: ['Machine Learning', 'Deep Learning', 'Computer Vision'] },
];

/* ── Floating academic icons config ── */
const FLOATERS = [
  { icon: <BookOpen size={32} />,      top: '8%',  left: '4%',  delay: '0s',    dur: '6s',  opacity: 0.55, color: '#a78bfa' },
  { icon: <Atom size={36} />,          top: '15%', left: '88%', delay: '1s',    dur: '7s',  opacity: 0.50, color: '#38bdf8' },
  { icon: <GraduationCap size={34} />, top: '35%', left: '2%',  delay: '2s',    dur: '8s',  opacity: 0.52, color: '#34d399' },
  { icon: <FlaskConical size={30} />,  top: '60%', left: '92%', delay: '0.5s',  dur: '6.5s',opacity: 0.50, color: '#fbbf24' },
  { icon: <Calculator size={32} />,    top: '75%', left: '6%',  delay: '1.5s',  dur: '7.5s',opacity: 0.52, color: '#f472b6' },
  { icon: <Globe2 size={34} />,        top: '88%', left: '85%', delay: '3s',    dur: '9s',  opacity: 0.48, color: '#818cf8' },
  { icon: <Microscope size={30} />,    top: '20%', left: '76%', delay: '2.5s',  dur: '8s',  opacity: 0.50, color: '#2dd4bf' },
  { icon: <PenTool size={28} />,       top: '50%', left: '96%', delay: '1s',    dur: '7s',  opacity: 0.50, color: '#c084fc' },
  { icon: <Lightbulb size={32} />,     top: '70%', left: '78%', delay: '0s',    dur: '6s',  opacity: 0.52, color: '#fb923c' },
  { icon: <BookMarked size={30} />,    top: '45%', left: '1%',  delay: '3.5s',  dur: '8.5s',opacity: 0.48, color: '#60a5fa' },
  { icon: <Star size={26} />,          top: '5%',  left: '50%', delay: '2s',    dur: '6s',  opacity: 0.50, color: '#facc15' },
  { icon: <Sparkles size={28} />,      top: '92%', left: '40%', delay: '1.5s',  dur: '7s',  opacity: 0.50, color: '#a78bfa' },
];

/* ─────────────────── COMPONENT ─────────────────── */
const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    setTimeout(() => setVisible(true), 100);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = useCallback((id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 antialiased overflow-x-hidden">

      <style>{`
        @keyframes floatY {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33%       { transform: translateY(-18px) rotate(3deg); }
          66%       { transform: translateY(-8px) rotate(-2deg); }
        }
        @keyframes floatX {
          0%, 100% { transform: translateX(0px); }
          50%       { transform: translateX(10px); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(32px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes pulseBig {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50%       { transform: scale(1.1); opacity: 1; }
        }
        @keyframes gradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .float-anim { animation: floatY var(--dur, 7s) var(--delay, 0s) ease-in-out infinite; }
        .fade-slide  { animation: fadeSlideUp 0.8s ease-out forwards; opacity: 0; }
        .fade-in-only { animation: fadeIn 1s ease-out forwards; opacity: 0; }
        .spin-slow   { animation: spinSlow 20s linear infinite; }
        .pulse-big   { animation: pulseBig 4s ease-in-out infinite; }
        .stat-card:hover { transform: translateY(-4px) scale(1.02); }
        .stat-card { transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1); }
        .feature-card:hover { transform: translateY(-6px); box-shadow: 0 20px 40px -12px rgba(0,0,0,0.15); }
        .feature-card { transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1); }
        .step-card:hover .step-icon { transform: scale(1.1) rotate(-5deg); }
        .step-icon { transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1); }
        .hero-gradient {
          background: linear-gradient(-45deg, #1e1b4b, #2d1b69, #1e3a8a, #0f172a, #1e1b4b);
          background-size: 400% 400%;
          animation: gradientShift 12s ease infinite;
        }
        .mesh-overlay {
          background-image:
            radial-gradient(circle at 20% 30%, rgba(139,92,246,0.35) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(59,130,246,0.28) 0%, transparent 45%),
            radial-gradient(circle at 50% 80%, rgba(16,185,129,0.22) 0%, transparent 50%),
            radial-gradient(circle at 10% 70%, rgba(168,85,247,0.28) 0%, transparent 40%);
        }
        .dot-grid {
          background-image: radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .section-divider {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #f8fafc 100%);
        }
        .faq-open { animation: fadeSlideUp 0.25s ease-out; }
      `}</style>

      {/* ══════════════ NAVBAR ══════════════ */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-400 ${
        scrolled
          ? 'bg-white/96 backdrop-blur-md shadow-[0_1px_20px_rgba(0,0,0,0.08)] border-b border-gray-100'
          : 'bg-transparent border-b border-white/10'
      }`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center h-[65px]">
          {/* Logo — left */}
          <Link to="/" className="flex items-center gap-2.5 select-none group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30 group-hover:shadow-violet-500/50 transition-shadow">
              <BookOpen size={16} className="text-white" />
            </div>
            <span className={`font-bold text-[18px] tracking-tight transition-colors ${scrolled ? 'text-gray-900' : 'text-white'}`}>
              CurricuForge
            </span>
          </Link>

          {/* Nav — center */}
          <nav className="hidden md:flex items-center gap-1 mx-auto">
            {NAV_LINKS.map(({ label, id }) => (
              <button key={id} onClick={() => scrollTo(id)}
                className={`px-4 py-2 text-[14px] font-medium rounded-lg transition-all duration-150 ${
                  scrolled
                    ? 'text-gray-600 hover:text-violet-600 hover:bg-violet-50'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}>
                {label}
              </button>
            ))}
          </nav>

          {/* Actions — right */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            <Link to="/login" className={`px-4 py-2 text-[14px] font-medium rounded-lg transition-all ${
              scrolled ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100' : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}>Log in</Link>
            <Link to="/register"
              className="flex items-center gap-1.5 px-5 py-2.5 text-[14px] font-semibold bg-white text-violet-700 rounded-xl hover:bg-violet-50 transition-all shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5">
              Get Started Free <ArrowRight size={14} />
            </Link>
          </div>

          <button className={`md:hidden ml-auto p-2 rounded-lg transition-colors ${scrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'}`}
            onClick={() => setMobileOpen(o => !o)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 space-y-1 shadow-2xl">
            {NAV_LINKS.map(({ label, id }) => (
              <button key={id} onClick={() => scrollTo(id)}
                className="w-full text-left px-4 py-3 text-sm font-medium text-gray-700 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-all">
                {label}
              </button>
            ))}
            <div className="pt-3 border-t border-gray-100 flex gap-2">
              <Link to="/login" className="flex-1 text-center py-2.5 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50">Log in</Link>
              <Link to="/register" className="flex-1 text-center py-2.5 text-sm font-semibold bg-violet-600 text-white rounded-xl">Get Started</Link>
            </div>
          </div>
        )}
      </header>

      {/* ══════════════ HERO ══════════════ */}
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden hero-gradient">

        {/* Mesh colour overlay */}
        <div className="absolute inset-0 mesh-overlay pointer-events-none" />
        {/* Dot grid */}
        <div className="absolute inset-0 dot-grid pointer-events-none opacity-60" />

        {/* Rotating ring */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-white/20 spin-slow pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-white/15 spin-slow pointer-events-none" style={{ animationDirection: 'reverse', animationDuration: '30s' }} />

        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/40 rounded-full blur-[80px] pulse-big pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/35 rounded-full blur-[80px] pulse-big pointer-events-none" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-emerald-500/30 rounded-full blur-[70px] pulse-big pointer-events-none" style={{ animationDelay: '1s' }} />

        {/* Floating academic icons */}
        {FLOATERS.map((f, i) => (
          <div key={i}
            className="float-anim absolute pointer-events-none select-none"
            style={{
              top: f.top, left: f.left,
              color: f.color, opacity: f.opacity,
              '--dur': f.dur, '--delay': f.delay,
            } as React.CSSProperties}>
            {f.icon}
          </div>
        ))}

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-20">
          <div className={`max-w-3xl mx-auto text-center mb-14 transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>

            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white/90 text-xs font-semibold px-4 py-1.5 rounded-full mb-8 backdrop-blur-sm">
              <Sparkles size={12} className="text-yellow-300" />
              Powered by Google Gemini 2.5 Flash
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-[76px] font-extrabold tracking-[-0.03em] leading-[1.05] text-white mb-6">
              Design World-Class
              <br />
              <span className="relative">
                <span className="bg-gradient-to-r from-violet-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                  Curricula in Minutes
                </span>
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/65 leading-relaxed max-w-2xl mx-auto mb-10">
              The AI-powered platform for universities, colleges, and corporate trainers to generate complete course structures, assessments, and industry-aligned programs — instantly.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button onClick={() => navigate('/register')}
                className="group flex items-center gap-2 px-9 py-4 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-400 hover:to-indigo-400 text-white font-semibold text-[15px] rounded-xl transition-all shadow-2xl shadow-violet-900/40 hover:shadow-violet-900/60 hover:-translate-y-1">
                Start Designing Free
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={() => scrollTo('how-it-works')}
                className="flex items-center gap-2 px-9 py-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-[15px] rounded-xl transition-all backdrop-blur-sm">
                See How It Works
              </button>
            </div>

            {/* Trust line */}
            <div className="mt-8 flex items-center justify-center gap-6 text-white/40 text-xs">
              {['No credit card required', 'Free forever', 'Instant access'].map((t, i) => (
                <span key={t} className="flex items-center gap-1.5">
                  {i > 0 && <span className="w-1 h-1 rounded-full bg-white/30" />}
                  <CheckCircle size={11} className="text-emerald-400" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* ── App Mockup ── */}
          <div className={`relative max-w-5xl mx-auto transition-all duration-1000 delay-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
            {/* Glow behind mockup */}
            <div className="absolute -inset-4 bg-gradient-to-r from-violet-500/20 via-sky-500/10 to-emerald-500/20 rounded-3xl blur-2xl pointer-events-none" />

            <div className="relative bg-[#0f1117] rounded-2xl shadow-[0_32px_80px_rgba(0,0,0,0.6)] border border-white/10 overflow-hidden">
              {/* Browser chrome */}
              <div className="flex items-center gap-1.5 px-4 py-3 bg-[#1a1d27] border-b border-white/5">
                <span className="w-3 h-3 rounded-full bg-[#FF5F57]" />
                <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                <span className="w-3 h-3 rounded-full bg-[#28C840]" />
                <div className="ml-4 flex-1 bg-[#252836] border border-white/5 rounded-lg px-3 py-1.5 text-[11px] text-gray-500 font-mono max-w-xs">
                  curricuforge.app / curriculum / ai-bsc
                </div>
                <div className="ml-auto flex items-center gap-1.5 mr-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-gray-500">AI Generating…</span>
                </div>
              </div>

              <div className="flex" style={{ minHeight: 420 }}>
                {/* Sidebar */}
                <aside className="hidden sm:flex flex-col w-48 bg-[#13161f] border-r border-white/5 p-3 gap-0.5 flex-shrink-0">
                  <p className="text-[9px] font-bold text-gray-600 uppercase tracking-widest px-3 mb-2 mt-1">Navigation</p>
                  {SIDEBAR.map(item => (
                    <div key={item.label} className={`flex items-center gap-2 text-[12px] px-3 py-2 rounded-lg font-medium cursor-default transition-colors ${
                      item.active
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/50'
                        : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
                    }`}>
                      <span className="text-[13px] leading-none">{item.icon}</span>
                      {item.label}
                    </div>
                  ))}
                </aside>

                {/* Main */}
                <div className="flex-1 p-5 space-y-4 bg-[#0f1117]">
                  {/* Course header */}
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/5">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[11px] font-bold bg-violet-900/60 text-violet-300 border border-violet-700/50 px-2.5 py-0.5 rounded-full">B.Sc Program</span>
                        <span className="text-[11px] text-gray-500">4 Years · Advanced · AI Domain</span>
                      </div>
                      <h2 className="text-[15px] font-bold text-white leading-snug">Bachelor of Science in Artificial Intelligence</h2>
                      <p className="text-[12px] text-gray-500 mt-1 leading-relaxed max-w-lg">
                        Industry-aligned curriculum preparing students for ML, data science, deep learning, NLP, and AI deployment.
                      </p>
                    </div>
                    <span className="hidden lg:block text-[11px] font-semibold bg-emerald-900/50 text-emerald-400 border border-emerald-700/50 px-2.5 py-1 rounded-lg flex-shrink-0">✓ Generated</span>
                  </div>

                  {/* Semester cards */}
                  <div>
                    <p className="text-[9px] font-bold text-gray-600 uppercase tracking-widest mb-2.5">Semester Overview</p>
                    <div className="grid grid-cols-3 gap-3">
                      {SEMESTERS.map(s => (
                        <div key={s.label} className="rounded-xl border border-white/5 bg-[#1a1d27] p-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.tag}`}>{s.label}</span>
                          <ul className="mt-2 space-y-1.5">
                            {s.topics.map(t => (
                              <li key={t} className="flex items-center gap-1.5 text-[11px] text-gray-400">
                                <span className="w-1 h-1 rounded-full bg-gray-600 flex-shrink-0" />{t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-blue-950/40 border border-blue-800/30 rounded-xl p-3">
                      <p className="text-[9px] font-bold text-blue-400 uppercase tracking-widest mb-2">Learning Outcomes</p>
                      {['Build & train AI models','Analyze large datasets','Deploy ML applications','Solve real-world problems'].map(o => (
                        <div key={o} className="flex items-center gap-1.5 mb-1.5">
                          <CheckCircle size={10} className="text-blue-400 flex-shrink-0" />
                          <span className="text-[11px] text-gray-400">{o}</span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2.5">
                      <div className="bg-emerald-950/40 border border-emerald-800/30 rounded-xl p-3">
                        <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest mb-2">Projects</p>
                        {['Chatbot Development','Recommendation Engine','Image Classification'].map(p => (
                          <div key={p} className="flex items-center gap-1.5 mb-1">
                            <span className="w-1 h-1 bg-emerald-500 rounded-full flex-shrink-0" />
                            <span className="text-[11px] text-gray-400">{p}</span>
                          </div>
                        ))}
                      </div>
                      <div className="bg-violet-950/40 border border-violet-800/30 rounded-xl p-3">
                        <p className="text-[9px] font-bold text-violet-400 uppercase tracking-widest mb-1.5">Career Paths</p>
                        <div className="flex flex-wrap gap-1">
                          {['AI Engineer','ML Engineer','Data Scientist','NLP Engineer'].map(c => (
                            <span key={c} className="text-[10px] bg-violet-900/60 text-violet-300 border border-violet-700/40 px-2 py-0.5 rounded-full">{c}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-16 sm:h-20">
            <path d="M0 40 C360 80 1080 0 1440 40 L1440 80 L0 80 Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ══════════════ STATS ══════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {STATS.map((s, i) => (
              <div key={i} className="stat-card relative overflow-hidden rounded-2xl p-7 text-center cursor-default shadow-sm border border-gray-100"
                style={{ animationDelay: `${i * 0.1}s` }}>
                <div className={`absolute inset-0 bg-gradient-to-br ${s.color} opacity-[0.06] pointer-events-none`} />
                <div className={`relative w-12 h-12 bg-gradient-to-br ${s.color} rounded-2xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg`}>
                  {s.icon}
                </div>
                <div className="relative text-[32px] font-extrabold text-gray-900 tracking-tight leading-none">{s.val}</div>
                <div className="relative text-sm text-gray-500 mt-2 font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ FEATURES ══════════════ */}
      <section id="features" className="py-24 scroll-mt-16 relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #f8f7ff 0%, #f0f4ff 50%, #f8f7ff 100%)' }}>
        {/* BG academic pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.035]"
          style={{ backgroundImage: 'radial-gradient(circle, #7c3aed 1.5px, transparent 1.5px)', backgroundSize: '36px 36px' }} />

        {/* Floating decorative orbs */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-violet-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 left-10 w-64 h-64 bg-sky-200/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block text-xs font-bold text-violet-700 bg-violet-100 border border-violet-200 px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest">Features</span>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-5">
              Everything to build{' '}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">great curricula</span>
            </h2>
            <p className="text-lg text-gray-500 leading-relaxed">A complete, end-to-end platform built for modern educators, training teams, and academic institutions.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i}
                className={`feature-card group relative bg-white rounded-2xl border ${f.border} p-7 cursor-default overflow-hidden shadow-sm hover:shadow-2xl`}
                style={{ animationDelay: `${i * 0.1}s` }}>
                {/* Corner glow */}
                <div className={`absolute -top-10 -right-10 w-32 h-32 ${f.bg} rounded-full opacity-40 group-hover:opacity-70 transition-opacity pointer-events-none`} />
                <div className={`relative w-12 h-12 ${f.bg} ${f.color} rounded-2xl flex items-center justify-center mb-5 shadow-sm`}>{f.icon}</div>
                <h3 className="relative text-[15px] font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="relative text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ HOW IT WORKS ══════════════ */}
      <section id="how-it-works" className="py-24 bg-white scroll-mt-16 relative overflow-hidden">
        {/* Subtle wave bg */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(135deg, #f0f9ff 25%, transparent 25%), linear-gradient(225deg, #f0f9ff 25%, transparent 25%), linear-gradient(315deg, #f0f9ff 25%, transparent 25%), linear-gradient(45deg, #f0f9ff 25%, transparent 25%)', backgroundSize: '80px 80px', opacity: 0.4 }} />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block text-xs font-bold text-sky-700 bg-sky-100 border border-sky-200 px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest">Process</span>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-5">
              From idea to curriculum{' '}
              <span className="bg-gradient-to-r from-sky-500 to-cyan-500 bg-clip-text text-transparent">in 4 steps</span>
            </h2>
            <p className="text-lg text-gray-500">Simple, fast, and powerful — no experience required.</p>
          </div>

          <div className="relative grid md:grid-cols-4 gap-6">
            {/* Connector */}
            <div className="hidden md:block absolute top-[52px] left-[calc(12.5%+28px)] right-[calc(12.5%+28px)] h-0.5"
              style={{ background: 'linear-gradient(90deg, #a78bfa, #38bdf8, #34d399, #fb923c)' }} />

            {STEPS.map((step, i) => (
              <div key={i} className="step-card relative flex flex-col items-center text-center group">
                <div className={`relative z-10 w-[88px] h-[88px] bg-gradient-to-br ${step.color} rounded-2xl flex flex-col items-center justify-center mb-5 shadow-xl group-hover:shadow-2xl group-hover:-translate-y-2 transition-all duration-300`}>
                  <span className="step-icon text-white">{step.icon}</span>
                  <span className="text-[10px] font-bold text-white/70 mt-1">{step.n}</span>
                </div>
                <h3 className="font-bold text-[15px] text-gray-900 mb-2">{step.title}</h3>
                <p className="text-[13px] text-gray-500 leading-relaxed px-2">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <button onClick={() => navigate('/register')}
              className="group inline-flex items-center gap-2 px-9 py-4 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white font-semibold text-[15px] rounded-xl transition-all shadow-xl shadow-sky-200 hover:shadow-sky-300 hover:-translate-y-1">
              Try It Free Now <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════ FAQ ══════════════ */}
      <section id="faq" className="py-24 scroll-mt-16 relative overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #fdf4ff 0%, #f5f3ff 50%, #fdf4ff 100%)' }}>

        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-violet-200/30 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-indigo-200/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid lg:grid-cols-[380px_1fr] gap-16 items-start">

            {/* Left */}
            <div className="lg:sticky lg:top-24">
              <span className="inline-block text-xs font-bold text-violet-700 bg-violet-100 border border-violet-200 px-4 py-1.5 rounded-full mb-5 uppercase tracking-widest">FAQ</span>
              <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-5">
                Frequently asked{' '}
                <span className="bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">questions</span>
              </h2>
              <p className="text-gray-500 leading-relaxed mb-8 text-[15px]">
                Everything you need to know about CurricuForge. Can't find an answer? Reach out to us anytime.
              </p>
              <button onClick={() => navigate('/register')}
                className="group inline-flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-6 py-3 rounded-xl transition-all shadow-lg shadow-violet-200 hover:shadow-violet-300 hover:-translate-y-0.5">
                Start for Free <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Right */}
            <div className="space-y-3">
              {FAQS.map((faq, i) => (
                <div key={i}
                  className={`rounded-2xl border bg-white overflow-hidden transition-all duration-300 ${
                    openFaq === i
                      ? 'border-violet-300 shadow-lg shadow-violet-100'
                      : 'border-gray-200 hover:border-violet-200 hover:shadow-md shadow-sm'
                  }`}>
                  <button
                    className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 group"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                    <span className={`font-semibold text-[14px] leading-snug transition-colors ${openFaq === i ? 'text-violet-700' : 'text-gray-900'}`}>{faq.q}</span>
                    <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all mt-0.5 ${openFaq === i ? 'bg-violet-100 text-violet-600 rotate-180' : 'bg-gray-100 text-gray-500'}`}>
                      <ChevronDown size={15} />
                    </div>
                  </button>
                  {openFaq === i && (
                    <div className="faq-open px-6 pb-5 text-[14px] text-gray-500 leading-relaxed border-t border-violet-100 pt-4">{faq.a}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ CTA ══════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl"
            style={{ background: 'linear-gradient(-45deg, #1e1b4b, #312e81, #1e3a8a, #0f172a)', backgroundSize: '400% 400%', animation: 'gradientShift 10s ease infinite' }}>

            {/* Mesh */}
            <div className="absolute inset-0 mesh-overlay pointer-events-none" />
            <div className="absolute inset-0 dot-grid pointer-events-none opacity-50" />

            {/* Floating icons inside CTA */}
            {[
              { icon: <BookOpen size={24} />, top: '10%', left: '5%', delay: '0s', color: 'rgba(167,139,250,0.3)' },
              { icon: <GraduationCap size={28} />, top: '70%', left: '8%', delay: '1s', color: 'rgba(96,165,250,0.25)' },
              { icon: <Atom size={22} />, top: '15%', right: '6%', delay: '2s', color: 'rgba(52,211,153,0.25)' },
              { icon: <Brain size={26} />, top: '65%', right: '5%', delay: '0.5s', color: 'rgba(251,191,36,0.25)' },
            ].map((f, i) => (
              <div key={i} className="float-anim absolute pointer-events-none"
                style={{ top: f.top, left: (f as any).left, right: (f as any).right, color: f.color, '--dur': '7s', '--delay': f.delay } as React.CSSProperties}>
                {f.icon}
              </div>
            ))}

            <div className="relative py-20 px-8 text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white/80 text-xs font-semibold px-4 py-1.5 rounded-full mb-8">
                <Sparkles size={12} className="text-yellow-300" /> Join 10,000+ educators worldwide
              </div>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-5">
                Ready to build world-class curricula?
              </h2>
              <p className="text-xl text-white/60 mb-10 leading-relaxed">
                Design complete, industry-aligned programs in seconds, not weeks.
              </p>
              <button onClick={() => navigate('/register')}
                className="group inline-flex items-center gap-2 bg-white text-violet-700 font-bold px-10 py-4 rounded-xl text-base hover:bg-violet-50 transition-all hover:-translate-y-1 shadow-2xl hover:shadow-3xl">
                Start for Free — No Credit Card Required
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="mt-6 flex items-center justify-center gap-6 text-white/35 text-xs">
                {['No credit card', 'Instant access', 'Free forever'].map((t, i) => (
                  <span key={t} className="flex items-center gap-1.5">
                    {i > 0 && <span className="w-1 h-1 bg-white/30 rounded-full" />}
                    <CheckCircle size={11} className="text-emerald-400" /> {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ FOOTER ══════════════ */}
      <footer className="bg-gray-950 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/40">
              <BookOpen size={14} className="text-white" />
            </div>
            <span className="font-bold text-white tracking-tight">CurricuForge</span>
          </div>
          <p className="text-sm text-gray-600">© {new Date().getFullYear()} CurricuForge. AI-Powered Curriculum Design Platform.</p>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            {['Privacy', 'Terms', 'Contact'].map(l => (
              <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
