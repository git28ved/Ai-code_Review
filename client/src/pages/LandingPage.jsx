import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Sparkles,
  Zap,
  Shield,
  Bug,
  ArrowRight,
  CheckCircle2,
  Star,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Bug,
    title: 'Bug Detection',
    description: 'Catch logic errors, null-pointer exceptions, and runtime crashes before they hit production.',
    color: 'text-red-400',
    bg: 'bg-red-950/30',
    border: 'border-red-800/30',
  },
  {
    icon: Zap,
    title: 'Performance Insights',
    description: 'Identify O(n²) loops, redundant computations, and memory-inefficient patterns.',
    color: 'text-amber-400',
    bg: 'bg-amber-950/30',
    border: 'border-amber-800/30',
  },
  {
    icon: Shield,
    title: 'Security Analysis',
    description: 'Detect injection vulnerabilities, insecure configurations, and exposed credentials.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-950/30',
    border: 'border-emerald-800/30',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Review',
    description: 'Gemini AI provides senior-engineer-level insights far beyond what linters can catch.',
    color: 'text-brand-400',
    bg: 'bg-brand-950/30',
    border: 'border-brand-800/30',
  },
];

const STEPS = [
  { num: '01', title: 'Paste or Upload', desc: 'Drop your JavaScript, TypeScript, or Python code into the editor' },
  { num: '02', title: 'Static Analysis', desc: 'ESLint & Pylint scan for errors, warnings, and style violations instantly' },
  { num: '03', title: 'AI Deep Review', desc: 'Gemini AI reviews bugs, architecture, security, naming, and complexity' },
  { num: '04', title: 'Actionable Report', desc: 'Get a structured dashboard with severity badges and specific suggestions' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-950 text-slate-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-surface-800/60 bg-surface-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-md">
              <Code2 size={16} className="text-white" />
            </div>
            <span className="font-bold text-slate-100">CodeReview <span className="text-brand-400">AI</span></span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">
              Get started free
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/10 rounded-full blur-3xl" />
          <div className="absolute top-20 right-0 w-80 h-80 bg-purple-600/8 rounded-full blur-3xl" />
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(99,102,241,0.06) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="relative max-w-5xl mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-600/10 border border-brand-600/20 text-brand-400 text-sm font-medium mb-8">
            <Sparkles size={14} />
            Powered by Google Gemini AI + ESLint/Pylint
          </div>

          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-6">
            Your AI Senior
            <br />
            <span className="text-gradient">Code Reviewer</span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Paste code or upload files. Get instant static analysis + AI-powered feedback on bugs, security, performance, and architecture — in seconds.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/register" id="hero-cta" className="btn-primary text-base px-7 py-3.5">
              Start reviewing for free
              <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-7 py-3.5">
              Sign in
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-6 mt-10 text-xs text-slate-500">
            {['No credit card required', 'JavaScript & Python', 'Instant results'].map((t) => (
              <div key={t} className="flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-emerald-500" />
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-100 mb-3">
            Beyond basic linting
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Two-stage analysis: static linters catch the obvious, then Gemini AI finds what they miss.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, description, color, bg, border }) => (
            <div key={title} className={`card p-6 border ${border} ${bg} hover:-translate-y-1 transition-transform duration-200`}>
              <div className={`w-10 h-10 rounded-xl ${bg} border ${border} flex items-center justify-center mb-4`}>
                <Icon size={20} className={color} />
              </div>
              <h3 className="font-semibold text-slate-100 mb-2">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface-900/50 border-y border-surface-800">
        <div className="max-w-5xl mx-auto px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-100 mb-3">How it works</h2>
            <p className="text-slate-400">From code to insight in under 30 seconds</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, i) => (
              <div key={step.num} className="relative">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl font-extrabold text-gradient">{step.num}</span>
                  {i < STEPS.length - 1 && (
                    <div className="hidden lg:block flex-1 h-px bg-gradient-to-r from-brand-600/30 to-transparent" />
                  )}
                </div>
                <h3 className="font-semibold text-slate-100 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 py-24 text-center">
        <div className="card p-10">
          <div className="inline-flex items-center gap-2 mb-4 text-amber-400">
            {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
          </div>
          <h2 className="text-3xl font-bold text-slate-100 mb-3">
            Write better code, faster
          </h2>
          <p className="text-slate-400 mb-8">
            Join developers who use CodeReview AI to catch issues early and learn from their mistakes.
          </p>
          <Link to="/register" className="btn-primary text-base px-8 py-3.5 inline-flex">
            Create your free account
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-800 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Code2 size={14} />
            <span>CodeReview AI</span>
          </div>
          <p className="text-slate-600 text-xs">
            Built with React, Express, MongoDB & Google Gemini AI
          </p>
        </div>
      </footer>
    </div>
  );
}
