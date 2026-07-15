import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, Mail, Lock, Eye, EyeOff, AlertCircle, LogIn, Loader2 } from 'lucide-react';
import { signIn } from '../lib/auth';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('admin@scalex.in');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setError(null);

    const { error: authError } = await signIn(email, password);

    if (authError) {
      setError('Invalid email or password. Please try again.');
      setIsLoading(false);
      return;
    }

    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-[#030305] flex items-center justify-center px-4 relative overflow-hidden selection:bg-neon-lime selection:text-black">

      {/* Background ambient glows */}
      <div className="absolute top-[-15%] right-[-10%] w-[600px] h-[600px] bg-[#ccff00]/8 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/5 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] left-[50%] w-[300px] h-[300px] bg-[#ccff00]/4 blur-[100px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-md relative"
      >
        {/* Card */}
        <div className="bg-[#0a0a0d]/90 backdrop-blur-xl border border-neutral-800/70 rounded-3xl p-8 sm:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.7)] relative overflow-hidden">

          {/* Top glow line */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#ccff00]/40 to-transparent" />

          {/* Logo + Title */}
          <div className="text-center mb-8 space-y-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="flex justify-center"
            >
              <div className="w-14 h-14 bg-[#ccff00] rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(204,255,0,0.4)] relative">
                <Zap className="w-7 h-7 text-black fill-black" />
                {/* Ping pulse */}
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ccff00] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#ccff00]" />
                </span>
              </div>
            </motion.div>

            <div>
              <h1 className="text-2xl font-black text-white tracking-tight font-display">
                Scale<span className="text-[#ccff00]">X</span> Admin
              </h1>
              <p className="text-sm text-neutral-500 mt-1 font-sans">
                CRM Dashboard · Secure Access
              </p>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex items-start gap-3 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p className="text-xs text-red-300 font-sans leading-relaxed">{error}</p>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-widest text-neutral-500 uppercase font-mono">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@scalex.in"
                  className="w-full bg-[#111114] border border-neutral-800 focus:border-[#ccff00]/60 rounded-xl pl-11 pr-4 py-3.5 text-sm text-white focus:outline-none transition-all duration-200 font-sans placeholder:text-neutral-700"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-widest text-neutral-500 uppercase font-mono">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#111114] border border-neutral-800 focus:border-[#ccff00]/60 rounded-xl pl-11 pr-12 py-3.5 text-sm text-white focus:outline-none transition-all duration-200 font-sans placeholder:text-neutral-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-400 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full mt-2 py-4 bg-[#ccff00] hover:bg-[#b5ff00] text-black font-extrabold text-sm rounded-xl flex items-center justify-center gap-2.5 transition-all duration-300 shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:shadow-[0_0_35px_rgba(204,255,0,0.5)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer uppercase tracking-wider font-sans"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 stroke-[2.5]" />
                  Sign In to Dashboard
                </>
              )}
            </button>

          </form>

          {/* Footer note */}
          <div className="mt-8 pt-6 border-t border-neutral-900 text-center">
            <p className="text-[11px] text-neutral-600 font-sans">
              🔒 Secured with Supabase Auth · ScaleX CRM v2.0
            </p>
          </div>

        </div>

        {/* Bottom tagline */}
        <p className="text-center mt-6 text-[11px] text-neutral-700 font-mono tracking-wider uppercase">
          ScaleX · Admin Portal · Confidential
        </p>
      </motion.div>
    </div>
  );
}
