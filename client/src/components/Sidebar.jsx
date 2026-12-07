import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import {
  LayoutDashboard,
  Eye,
  Wheat,
  ShieldAlert,
  Activity,
  Users,
  Sparkles,
  Scale,
  Boxes,
  Warehouse,
  FileText,
  BotMessageSquare,
  Settings,
  X,
  Award,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  const navItems = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/feed-analysis', label: t('nav.feedAnalysis'), icon: Eye, badge: 'AI' },
    { to: '/silage-analysis', label: t('nav.silageAnalysis'), icon: Wheat },
    { to: '/adulteration-detection', label: t('nav.adulteration'), icon: ShieldAlert },
    { to: '/nutritional-analysis', label: t('nav.nutritionalAnalysis'), icon: Activity },
    { to: '/animals', label: t('nav.animalManagement'), icon: Users },
    { to: '/nutrition-advisor', label: t('nav.nutritionAdvisor'), icon: Sparkles },
    { to: '/ration-planner', label: t('nav.rationPlanner'), icon: Scale, badge: 'Opt' },
    { to: '/inventory', label: t('nav.inventory'), icon: Boxes },
    { to: '/storage-risk', label: t('nav.storageRisk'), icon: Warehouse },
    { to: '/reports', label: t('nav.reports'), icon: FileText },
    { to: '/chatbot', label: t('nav.chatbot'), icon: BotMessageSquare, badge: 'AI' },
    { to: '/profile', label: t('nav.profile'), icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-agri-dark/60 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed lg:sticky top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)] bg-white/90 dark:bg-[#09180F]/90 backdrop-blur-xl border-r border-agri-cream dark:border-emerald-900/40 shadow-sm transition-all duration-300 ease-in-out overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex flex-col h-full justify-between">
          <div>
            {/* Mobile Header */}
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-agri-cream dark:border-emerald-900/40 lg:hidden">
              <span className="text-xs font-black text-agri-forest dark:text-agri-lime uppercase tracking-wider">
                System Navigation
              </span>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-agri-forest dark:hover:text-agri-lime hover:bg-agri-cream dark:hover:bg-emerald-950/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation links */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-agri-forest to-agri-primary text-white shadow-md shadow-agri-forest/25 translate-x-0.5'
                          : 'text-slate-600 dark:text-slate-300 hover:text-agri-forest dark:hover:text-agri-lime hover:bg-agri-cream/70 dark:hover:bg-emerald-950/60'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                              isActive
                                ? 'bg-white/20 text-agri-lime'
                                : 'bg-agri-cream/60 dark:bg-emerald-950/60 text-agri-forest dark:text-agri-lime group-hover:bg-agri-cream'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                              isActive
                                ? 'bg-agri-lime text-agri-dark font-extrabold'
                                : 'bg-agri-cream dark:bg-emerald-950/80 text-agri-forest dark:text-agri-lime border border-agri-gold/40 dark:border-emerald-800'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Scientific Dairy Card */}
          <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-br from-agri-cream/90 to-[#EDE8D5] dark:from-emerald-950/60 dark:to-[#0c2417] border border-agri-gold/30 dark:border-emerald-800/40 shadow-xs">
            <div className="flex items-center gap-1.5 text-agri-forest dark:text-agri-lime text-xs font-black mb-1">
              <Award className="w-4 h-4 text-agri-gold dark:text-amber-400" />
              <span>ICAR & NRC Standards</span>
            </div>
            <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              Preliminary screening algorithms. Certified wet-chemistry advised for commercial feed certification.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
