import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Lock, Mail, ArrowRight, AlertCircle, Sparkles, Wheat, ShieldCheck } from 'lucide-react';

export const LoginView = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async () => {
    setEmail('farmer.sharma@example.com');
    setPassword('FarmerPass@2026');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-br from-agri-cream via-[#F0F5EC] to-[#E5EDE0] relative overflow-hidden">
      <div className="absolute top-1/4 -right-20 w-80 h-80 bg-agri-lime/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-agri-leaf/15 rounded-full blur-3xl pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-card rounded-3xl shadow-2xl border border-white p-7 sm:p-9 relative z-10"
      >
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-agri-forest via-agri-primary to-agri-leaf mx-auto flex items-center justify-center text-agri-lime text-2xl shadow-md shadow-agri-forest/20 mb-3.5 card-3d-hover">
            <Wheat className="w-7 h-7 text-agri-lime" />
          </div>
          <h1 className="text-2xl font-black text-agri-dark tracking-tight">Farmer Sign In</h1>
          <p className="text-xs text-slate-600 mt-1 font-medium">Access your dairy herd nutrition telemetry and silage records</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 mb-5 font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-agri-dark mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="farmer@example.com"
                required
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-agri-dark mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-agri-primary w-full py-3.5 text-xs font-bold uppercase tracking-wider disabled:opacity-50 shadow-md shadow-agri-primary/25 mt-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to AgriTech Dashboard</span>
                <ArrowRight className="w-4 h-4 text-agri-lime" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleQuickDemo}
            className="w-full py-2.5 px-3 rounded-xl bg-agri-cream hover:bg-agri-cream/80 border border-agri-gold/40 text-agri-forest text-xs font-black flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-agri-gold" />
            <span>Pre-fill Demo Credentials (farmer.sharma)</span>
          </button>

          <p className="text-center text-xs text-slate-600 font-medium">
            Don't have a farm account?{' '}
            <Link to="/register" className="font-bold text-agri-primary hover:text-agri-forest underline">
              Register here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
