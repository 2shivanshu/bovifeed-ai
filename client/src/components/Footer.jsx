import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ShieldCheck, Info, Wheat } from 'lucide-react';

export const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-gradient-to-b from-[#FAF8F5] to-agri-cream dark:from-[#06120A] dark:to-[#091A10] border-t border-agri-gold/30 dark:border-emerald-900/40 mt-auto py-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Persistent Scientific Honesty Disclaimer Banner */}
        <div className="rounded-2xl p-5 bg-gradient-to-r from-amber-50 to-[#FFFBF0] dark:from-amber-950/40 dark:to-amber-900/20 border border-amber-200/90 dark:border-amber-800/40 mb-7 flex items-start gap-3.5 text-amber-950 dark:text-amber-200 shadow-xs">
          <Info className="w-5 h-5 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="text-xs leading-relaxed font-medium">
            <span className="font-extrabold uppercase tracking-wider block mb-0.5 text-amber-900 dark:text-amber-300">
              Mandatory Scientific Testing Boundary
            </span>
            AI-generated assessments are preliminary visual screening tools and do not replace certified wet-chemistry or NIR laboratory testing for definitive nutritional composition, mycotoxin (aflatoxin) detection, chemical purity, or commercial feed certification.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2.5 font-medium">
            <div className="w-6 h-6 rounded-lg bg-agri-forest text-agri-lime flex items-center justify-center font-bold text-xs">
              <Wheat className="w-3.5 h-3.5" />
            </div>
            <span className="font-black text-agri-forest">{t('appName')} Pro</span>
            <span>•</span>
            <span>ICAR (2013) & NRC Dairy Standards Engine</span>
          </div>

          <div className="text-slate-500 font-medium text-center sm:text-right">
            © {new Date().getFullYear()} CattleFeed AI Systems. Designed for Agricultural Sustainability & Herd Productivity.
          </div>
        </div>
      </div>
    </footer>
  );
};
