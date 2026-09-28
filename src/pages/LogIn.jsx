import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext.jsx';
import { ThemeContext } from '../context/ThemeContext.jsx';
import { Mail, Lock, Eye, EyeOff, Chrome, ArrowRight, Check, X } from 'lucide-react';
import axios from "../axios.js";

export default function LogIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isShake, setIsShake] = useState(false);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { logIn } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const redirectByRole = () => {
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const resp = await axios.post("/api/auth/log-in",
        { email, password },
        { withCredentials: true }
      );

      if (resp.status === 200 && resp.data.user) {
        logIn(resp.data.user);
        toast.success('Logged in successfully');
        redirectByRole();
      }
    } catch (err) {
      const responseData = err.response?.data;
      const apiMessage = typeof responseData === 'string'
        ? responseData
        : responseData?.message || responseData?.error;
      setError(apiMessage || (err.response
        ? `Login failed (${err.response.status}). Please check your email and password.`
        : "Unexpected error during login"));
      setIsShake(true);
      setTimeout(() => setIsShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      document.cookie = `token=${token}; path=/; max-age=${60 * 60 * 24}`;
      
      (async () => {
        try {
          const me = await axios.get("/api/auth/me", { withCredentials: true });
          const userData = me.data.user;
          
          if (!userData?.role) {
            navigate(`/complete-profile?token=${token}`);
            return;
          }
          
          logIn(userData);
          toast.success('Logged in successfully');
          redirectByRole();
        } catch (err) {
          console.error(err);
          toast.error("Failed to fetch user info after login.");
          navigate('/');
        }
      })();
    }
  }, [searchParams, navigate, logIn]);

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <aside className="relative hidden min-h-screen w-[46%] flex-col justify-between overflow-hidden px-12 py-10 lg:flex xl:px-16" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
        <Link to="/" className="relative z-10 w-fit font-display text-3xl font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>SCROLLA</Link>
        <div className="relative z-10 max-w-xl pb-12">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent-primary)' }}>A place to share and connect</p>
          <h2 className="font-display text-6xl leading-[1.08] xl:text-7xl">Good things happen when we share.</h2>
          <p className="mt-7 max-w-sm text-lg leading-8" style={{ color: 'var(--text-secondary)' }}>Posts, perspectives, and people worth keeping up with. Your corner of the conversation is right here.</p>
        </div>
        <div className="relative z-10 flex items-center gap-4 border-t border-[var(--border)] pt-5 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
          <span>Read something good. Pass it on.</span>
        </div>
        <div aria-hidden="true" className="absolute -right-20 top-1/4 h-[28rem] w-[28rem] rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -right-8 top-[31%] h-[22rem] w-[22rem] rounded-full border border-white/10" />
      </aside>

      {/* Right Panel - Form */}
      <div className="flex min-h-screen w-full items-center justify-center px-6 py-10 sm:px-10 lg:w-[54%]" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[27rem]"
        >
          <Link to="/" className="mb-14 block w-fit font-display text-2xl font-bold tracking-wide text-[var(--text-primary)] lg:hidden">SCROLLA</Link>

          {/* Headline */}
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--accent-primary)' }}>Welcome back</p>
          <h1 className="font-display text-5xl font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
            Pick up where you left off.
          </h1>
          <p className={`mb-9 mt-3 ${theme === 'dark' ? 'text-[#a5aea8]' : 'text-[#666d65]'}`}>
            Sign in to your Scrolla account.
          </p>

          {/* Error State */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-500"
              >
                <X className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="relative">
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-3.5 pl-12 pr-4 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="relative">
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className={`w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-3.5 pl-12 pr-12 text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20 ${isShake ? 'animate-shake' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 hover:bg-[var(--bg-secondary)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm group relative"
                style={{ color: 'var(--accent-secondary)' }}
              >
                <span className="relative">
                  Forgot password?
                  <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-[var(--accent-secondary)] transition-all duration-300 group-hover:w-full" />
                </span>
              </Link>
            </div>

            {/* CTA Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.97 }}
              style={{ color: 'var(--accent-foreground)' }}
              className={`w-full relative overflow-hidden py-3.5 rounded-md font-semibold transition-colors ${
                loading 
                  ? 'bg-[#526257]/60 cursor-not-allowed' 
                  : 'bg-[var(--accent-primary)] hover:opacity-90'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="relative z-10">Continue</span>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>or continue with</span>
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
          </div>

          {/* Social Auth */}
          <div>
            <a
              href={`${import.meta.env.VITE_API_BASE_PROD}/api/auth/google`}
              className="flex w-full items-center justify-center gap-3 rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-3 font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              <Chrome className="w-5 h-5" />
              <span>Continue with Google</span>
            </a>
          </div>

          {/* Sign Up Link */}
          <p className={`text-center mt-9 ${theme === 'dark' ? 'text-[#a5aea8]' : 'text-[#666d65]'}`}>
            New around here?{' '}
            <Link 
              to="/sign-up" 
              className="inline-flex items-center gap-1 font-semibold group"
              style={{ color: 'var(--accent-primary)' }}
            >
              Create account
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, repeatDelay: 2 }}
              >
                <ArrowRight className="w-4 h-4" />
              </motion.span>
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
