import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { User, Mail, Lock, Phone, MapPin, Building2, ArrowRight, AlertCircle, Wheat } from 'lucide-react';

export const RegisterView = () => {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    language: 'en',
    farmName: '',
    state: 'Punjab',
    district: 'Ludhiana',
    village: '',
    cows: 10,
    buffaloes: 5,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        language: formData.language,
        farmName: formData.farmName || `${formData.name}'s Dairy Farm`,
        location: {
          state: formData.state,
          district: formData.district,
          village: formData.village,
        },
        herdSize: {
          total: Number(formData.cows) + Number(formData.buffaloes),
          cows: Number(formData.cows),
          buffaloes: Number(formData.buffaloes),
          calves: 0,
        },
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 py-10 bg-gradient-to-br from-agri-cream via-[#F0F5EC] to-[#E5EDE0] relative overflow-hidden">
      <div className="absolute top-1/4 -right-24 w-96 h-96 bg-agri-lime/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -left-24 w-96 h-96 bg-agri-leaf/15 rounded-full blur-3xl pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl glass-card rounded-3xl shadow-2xl border border-white p-7 sm:p-9 relative z-10"
      >
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-agri-forest via-agri-primary to-agri-leaf mx-auto flex items-center justify-center text-agri-lime text-2xl shadow-md shadow-agri-forest/20 mb-3.5 card-3d-hover">
            <Wheat className="w-7 h-7 text-agri-lime" />
          </div>
          <h1 className="text-2xl font-black text-agri-dark tracking-tight">Register Farm Account</h1>
          <p className="text-xs text-slate-600 mt-1 font-medium">
            Empower your dairy operation with AI-driven feed quality screening and precision ICAR nutrition
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 mb-5 font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Farmer Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Gurpreet Singh"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium placeholder-slate-400 focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="farmer@dairy.com"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium placeholder-slate-400 focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Create Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  required
                  minLength={6}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium placeholder-slate-400 focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium placeholder-slate-400 focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Dairy Farm / Unit Name</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  name="farmName"
                  value={formData.farmName}
                  onChange={handleChange}
                  placeholder="e.g. Green Pastures Dairy"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium placeholder-slate-400 focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">State / Province</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Cows in Herd</label>
              <input
                type="number"
                min="0"
                name="cows"
                value={formData.cows}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Buffaloes in Herd</label>
              <input
                type="number"
                min="0"
                name="buffaloes"
                value={formData.buffaloes}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-agri-primary w-full py-3.5 text-xs font-bold uppercase tracking-wider disabled:opacity-50 shadow-md shadow-agri-primary/25 mt-4"
          >
            {loading ? (
              <span>Registering Farm Account...</span>
            ) : (
              <>
                <span>Create Verified Farm Account</span>
                <ArrowRight className="w-4 h-4 text-agri-lime" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-agri-primary hover:text-agri-forest underline">
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
