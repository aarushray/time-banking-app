import React, { useState } from 'react';
import { Zap, Mail, Lock, User, AlertCircle, Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Screen = 'landing' | 'signin' | 'signup';

export function AuthScreen() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepActive, setKeepActive] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => { setError(''); setMessage(''); };

  const goTo = (s: Screen) => { reset(); setShowPassword(false); setScreen(s); };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    reset();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    reset();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name.trim() } },
    });
    if (error) setError(error.message);
    else setMessage('Account created! Check your email to confirm, then sign in.');
    setLoading(false);
  };

  // ── LANDING ──────────────────────────────────────────────────
  if (screen === 'landing') {
    return (
      <div className="min-h-screen bg-[#06071A] flex flex-col font-sans">
        <div className="flex-1 flex flex-col items-center justify-center px-10 gap-8">
          {/* Icon */}
          <div className="h-24 w-24 rounded-[28px] bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center shadow-xl shadow-indigo-950">
            <Zap className="h-11 w-11 text-indigo-400 fill-indigo-500/40" />
          </div>

          {/* Title */}
          <div className="text-center space-y-3">
            <h1 className="text-[2.75rem] font-black text-white tracking-[0.22em] uppercase leading-none">
              TimeBank
            </h1>
            <p className="text-[10px] text-indigo-300/50 tracking-[0.22em] uppercase font-semibold">
              A Community of Mutual Trust
            </p>
            <div className="w-8 h-[2px] bg-indigo-500/40 mx-auto rounded-full" />
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="px-8 pb-14 space-y-3.5">
          <button
            onClick={() => goTo('signin')}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm tracking-[0.18em] uppercase rounded-full transition-all active:scale-[0.97] shadow-lg shadow-indigo-950"
          >
            Sign In
          </button>
          <button
            onClick={() => goTo('signup')}
            className="w-full py-4 bg-slate-800/70 hover:bg-slate-700/70 border border-slate-700/50 text-slate-300 font-bold text-sm tracking-[0.18em] uppercase rounded-full transition-all active:scale-[0.97]"
          >
            Sign Up
          </button>
          <p className="text-center text-[10px] text-slate-700 tracking-wide pt-1">
            Trade hours of skill, help, and collaboration locally.
          </p>
        </div>
      </div>
    );
  }

  // ── SIGN IN ──────────────────────────────────────────────────
  if (screen === 'signin') {
    return (
      <div className="min-h-screen bg-[#06071A] flex flex-col px-8 pt-12 pb-14 font-sans">
        {/* Top bar */}
        <div className="flex items-center mb-14">
          <button
            onClick={() => goTo('landing')}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm font-medium transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>

        {/* Heading */}
        <div className="mb-14">
          <h2 className="text-[2.6rem] font-black text-white tracking-[0.1em] uppercase leading-[1.1]">
            Welcome<br />Back
          </h2>
          <p className="text-[10px] text-indigo-300/50 tracking-[0.22em] uppercase font-semibold mt-3">
            Secure Identity Hub
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSignIn} className="flex flex-col flex-1">
          <div className="space-y-6 flex-1">

            {/* Email */}
            <div className="flex items-center gap-4 border-b border-slate-700/50 pb-3">
              <Mail className="h-4 w-4 text-slate-500 shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 bg-transparent text-white placeholder:text-slate-600 text-sm outline-none"
              />
            </div>

            {/* Password */}
            <div className="flex items-center gap-4 border-b border-slate-700/50 pb-3">
              <Lock className="h-4 w-4 text-slate-500 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                className="flex-1 bg-transparent text-white placeholder:text-slate-600 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="text-slate-600 hover:text-slate-400 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {/* Remember me */}
            <button
              type="button"
              onClick={() => setKeepActive(v => !v)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className={`h-4 w-4 rounded border-[1.5px] flex items-center justify-center transition-colors shrink-0 ${
                keepActive ? 'bg-indigo-600 border-indigo-600' : 'border-slate-600'
              }`}>
                {keepActive && (
                  <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="text-[11px] text-slate-500 text-left">Keep me active on this workspace</span>
            </button>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 text-rose-400 text-xs">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Circular submit */}
          <div className="flex flex-col items-center gap-2.5 pt-10">
            <button
              type="submit"
              disabled={loading}
              className="h-[68px] w-[68px] rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 flex items-center justify-center shadow-xl shadow-indigo-950 transition-all active:scale-90"
            >
              <ArrowRight className="h-6 w-6 text-white" />
            </button>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.22em]">
              {loading ? 'Please wait…' : 'Submit'}
            </span>
          </div>
        </form>
      </div>
    );
  }

  // ── SIGN UP ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#06071A] flex flex-col px-8 pt-12 pb-14 font-sans">
      {/* Top bar */}
      <div className="flex items-center mb-12">
        <button
          onClick={() => goTo('landing')}
          className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
      </div>

      {/* Heading */}
      <div className="mb-10">
        <h2 className="text-[2.6rem] font-black text-white tracking-[0.1em] uppercase leading-[1.1]">
          Join The<br />Community
        </h2>
        <p className="text-[10px] text-indigo-300/50 tracking-[0.22em] uppercase font-semibold mt-3">
          Create Your Account
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSignUp} className="flex flex-col flex-1">
        <div className="space-y-6 flex-1">

          {/* Name */}
          <div className="flex items-center gap-4 border-b border-slate-700/50 pb-3">
            <User className="h-4 w-4 text-slate-500 shrink-0" />
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Full name"
              className="flex-1 bg-transparent text-white placeholder:text-slate-600 text-sm outline-none"
            />
          </div>

          {/* Email */}
          <div className="flex items-center gap-4 border-b border-slate-700/50 pb-3">
            <Mail className="h-4 w-4 text-slate-500 shrink-0" />
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email address"
              className="flex-1 bg-transparent text-white placeholder:text-slate-600 text-sm outline-none"
            />
          </div>

          {/* Password */}
          <div className="flex items-center gap-4 border-b border-slate-700/50 pb-3">
            <Lock className="h-4 w-4 text-slate-500 shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password (min. 6 characters)"
              minLength={6}
              className="flex-1 bg-transparent text-white placeholder:text-slate-600 text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="text-slate-600 hover:text-slate-400 transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Starting credits note */}
          <p className="text-[10px] text-slate-600 leading-relaxed">
            New members start with <strong className="text-indigo-400">5.0 TimeBank credits</strong> — 2.5 hours of community help.
          </p>

          {/* Error / success */}
          {error && (
            <div className="flex items-start gap-2 text-rose-400 text-xs">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {message && (
            <p className="text-emerald-400 text-xs leading-relaxed">{message}</p>
          )}
        </div>

        {/* Circular submit */}
        <div className="flex flex-col items-center gap-2.5 pt-10">
          <button
            type="submit"
            disabled={loading}
            className="h-[68px] w-[68px] rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 flex items-center justify-center shadow-xl shadow-indigo-950 transition-all active:scale-90"
          >
            <ArrowRight className="h-6 w-6 text-white" />
          </button>
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.22em]">
            {loading ? 'Please wait…' : 'Submit'}
          </span>
        </div>
      </form>
    </div>
  );
}
