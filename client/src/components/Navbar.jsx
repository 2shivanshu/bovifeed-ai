import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  Bell,
  Globe,
  User,
  LogOut,
  Menu,
  ShieldAlert,
  CheckCircle,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Wheat,
  Sun,
  Moon,
} from 'lucide-react';
import axios from 'axios';

export const Navbar = ({ onToggleSidebar }) => {
  const { user, profile, logout, isAuthenticated } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // 30s poll
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/v1/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      // quiet catch
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.post('/api/v1/notifications/mark-all-read');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {}
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#09180F]/90 backdrop-blur-xl border-b border-agri-cream dark:border-emerald-900/40 shadow-sm transition-colors duration-300">
      <div className="px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Left: Brand & Mobile Toggle */}
        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 text-agri-forest dark:text-agri-lime hover:text-agri-primary rounded-xl hover:bg-agri-cream/70 dark:hover:bg-emerald-950/60 transition-colors"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-agri-forest via-agri-primary to-agri-leaf flex items-center justify-center text-agri-lime shadow-md shadow-agri-forest/20 group-hover:scale-105 transition-all">
              <Wheat className="w-5 h-5 text-agri-lime" />
            </div>
            <div>
              <span className="font-black text-lg text-agri-forest dark:text-emerald-300 tracking-tight flex items-center gap-1.5">
                {t('appName')}
                <span className="bg-agri-cream dark:bg-emerald-950/80 text-agri-forest dark:text-agri-lime text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-agri-gold/40 dark:border-emerald-800 uppercase tracking-wider shadow-xs">
                  AI 3D Pro
                </span>
              </span>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-none">
                {profile?.farmName || t('appSubtitle')}
              </p>
            </div>
          </Link>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Active AI Status Pill */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-agri-cream/80 dark:bg-emerald-950/60 border border-agri-gold/30 dark:border-emerald-800 text-[11px] font-semibold text-agri-forest dark:text-agri-lime">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>ICAR 2013 Model Online</span>
          </div>

          {/* Theme Toggle (Dark / Light) */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-agri-cream/90 dark:bg-emerald-950/70 border border-agri-gold/30 dark:border-emerald-700/40 text-agri-forest dark:text-agri-lime hover:scale-105 active:scale-95 transition-all shadow-xs flex items-center justify-center group"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Dark Mode"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform" />
            ) : (
              <Moon className="w-4 h-4 text-agri-forest group-hover:-rotate-12 transition-transform" />
            )}
          </button>

          {/* Language Switcher Dropdown */}
          <div className="relative">
            <div className="flex items-center bg-agri-cream/90 dark:bg-emerald-950/70 border border-agri-gold/30 dark:border-emerald-700/40 rounded-xl p-1 text-xs font-semibold text-agri-dark shadow-xs">
              <Globe className="w-3.5 h-3.5 ml-1 text-agri-forest dark:text-agri-lime" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent pl-1.5 pr-2 py-0.5 text-xs text-agri-dark dark:text-slate-100 font-bold focus:outline-none cursor-pointer"
              >
                <option value="en" className="dark:bg-[#0B1D13] dark:text-slate-100">English (EN)</option>
                <option value="hi" className="dark:bg-[#0B1D13] dark:text-slate-100">हिन्दी (HI)</option>
                <option value="pa" className="dark:bg-[#0B1D13] dark:text-slate-100">ਪੰਜਾਬੀ (PA)</option>
              </select>
            </div>
          </div>

          {isAuthenticated ? (
            <>
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="relative p-2.5 text-agri-forest hover:text-agri-primary rounded-xl hover:bg-agri-cream/60 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifDropdown && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-card rounded-2xl shadow-2xl border border-agri-cream py-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-bold text-agri-forest">
                        {t('dashboard.unreadAlerts')} ({unreadCount})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-xs text-agri-primary hover:text-agri-forest font-bold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100/70">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          No active notifications
                        </div>
                      ) : (
                        notifications.slice(0, 6).map((notif) => (
                          <div
                            key={notif._id}
                            className={`p-3.5 hover:bg-agri-cream/40 transition-colors ${
                              !notif.isRead ? 'bg-agri-cream/20' : ''
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                                  notif.severity === 'critical'
                                    ? 'bg-rose-500'
                                    : notif.severity === 'warning'
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                                }`}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-agri-dark truncate">
                                  {notif.title}
                                </p>
                                <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                                  {notif.message}
                                </p>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                  {new Date(notif.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-agri-cream/60 transition-colors border border-transparent hover:border-agri-gold/30"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-agri-forest to-agri-primary text-agri-lime flex items-center justify-center font-black text-xs shadow-sm">
                    {user?.name?.charAt(0).toUpperCase() || 'F'}
                  </div>
                  <span className="hidden md:block text-xs font-bold text-agri-forest max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-52 glass-card rounded-2xl shadow-xl border border-white py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-agri-dark truncate">{user?.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-agri-cream/60 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-agri-forest" />
                      {t('nav.profile')}
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-500" />
                      {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-bold text-agri-forest hover:text-agri-primary rounded-xl hover:bg-agri-cream/70 transition-colors"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="btn-agri-primary px-3.5 py-1.5 text-xs font-bold"
              >
                {t('nav.register')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
