import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  User,
  Building2,
  Lock,
  Globe,
  Phone,
  CheckCircle,
  AlertCircle,
  Save,
  Wheat,
  ShieldCheck,
} from 'lucide-react';
import axios from 'axios';

export const ProfileView = () => {
  const { user, profile, updateProfileData } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    language: user?.language || language || 'en',
    farmName: profile?.farmName || '',
    state: profile?.location?.state || 'Punjab',
    district: profile?.location?.district || '',
    village: profile?.location?.village || '',
    cows: profile?.herdSize?.cows ?? 0,
    buffaloes: profile?.herdSize?.buffaloes ?? 0,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user && profile) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        language: user.language || 'en',
        farmName: profile.farmName || '',
        state: profile.location?.state || 'Punjab',
        district: profile.location?.district || '',
        village: profile.location?.village || '',
        cows: profile.herdSize?.cows ?? 0,
        buffaloes: profile.herdSize?.buffaloes ?? 0,
      });
    }
  }, [user, profile]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const cowsCount = Math.max(0, Number(formData.cows) || 0);
    const buffaloesCount = Math.max(0, Number(formData.buffaloes) || 0);
    try {
      setSavingProfile(true);
      await updateProfileData({
        name: formData.name,
        phone: formData.phone,
        language: formData.language,
        farmName: formData.farmName,
        location: {
          state: formData.state,
          district: formData.district,
          village: formData.village,
        },
        herdSize: {
          cows: cowsCount,
          buffaloes: buffaloesCount,
          calves: profile?.herdSize?.calves || 0,
          total: cowsCount + buffaloesCount,
        },
      });
      setLanguage(formData.language);
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      alert('Error updating profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    try {
      setSavingPassword(true);
      setPasswordError('');
      await axios.put('/api/v1/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPasswordSuccess(true);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Error changing password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <User className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('nav.profile')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed font-medium">
            Manage your verified farmer profile, dairy location, language preference, and account credentials.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-agri-cream text-agri-forest border border-agri-gold/40 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-agri-primary" /> Active Operator
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Farm & Personal Details Form */}
        <div className="md:col-span-7 glass-card rounded-3xl border border-white shadow-glass p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-xs font-black text-agri-forest uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-agri-primary" />
              <span>Personal & Farm Node Information</span>
            </h2>
            {profileSuccess && (
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 animate-in fade-in bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle className="w-3.5 h-3.5" /> Updated Successfully
              </span>
            )}
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">Farmer Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-agri-dark mb-1">Dairy Farm Name</label>
                <input
                  type="text"
                  value={formData.farmName}
                  onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">Preferred Language</label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-bold shadow-xs"
                >
                  <option value="en">English (EN)</option>
                  <option value="hi">हिन्दी (HI)</option>
                  <option value="pa">ਪੰਜਾਬੀ (PA)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">State / Province</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">District</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">Village / Town</label>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">Cows in Herd</label>
                <input
                  type="number"
                  min="0"
                  value={formData.cows}
                  onChange={(e) => setFormData({ ...formData, cows: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">Buffaloes in Herd</label>
                <input
                  type="number"
                  min="0"
                  value={formData.buffaloes}
                  onChange={(e) => setFormData({ ...formData, buffaloes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="btn-agri-primary text-xs py-2.5 px-5 shadow-sm flex items-center gap-2"
            >
              <Save className="w-4 h-4 text-agri-lime" />
              <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </div>

        {/* Change Password Security Card */}
        <div className="md:col-span-5 glass-card rounded-3xl border border-white shadow-glass p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-xs font-black text-agri-forest uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-agri-primary" />
              <span>Account Credentials</span>
            </h2>
            {passwordSuccess && (
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 animate-in fade-in bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle className="w-3.5 h-3.5" /> Changed
              </span>
            )}
          </div>

          {passwordError && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Current Password</label>
              <input
                type="password"
                required
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="btn-agri-primary w-full py-2.5 text-xs font-bold shadow-sm"
            >
              <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
