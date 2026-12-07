import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import {
  Eye,
  Wheat,
  ShieldCheck,
  Scale,
  Activity,
  BotMessageSquare,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Layers,
  ChevronRight,
  TrendingUp,
  Cpu,
  Shield,
  Award,
} from 'lucide-react';

import Cow3DScene from '../components/3d/Cow3DScene';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';

export const LandingPage = () => {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Eye,
      title: 'AI Feed & Silage Vision',
      desc: 'Screen dry fodder and fermented silage for fungal mold mycelium, discoloration, and aerobic spoilage with Grad-CAM visual heatmaps.',
      badge: 'MobileNetV3 + Grad-CAM',
      gradient: 'from-emerald-500/10 to-agri-primary/20',
      border: 'border-emerald-200',
    },
    {
      icon: Scale,
      title: 'Least-Cost Ration Optimizer',
      desc: 'Formulate mathematically balanced daily rations using SciPy Linear Programming, minimizing feeding costs while preventing rumen acidosis.',
      badge: 'SciPy Simplex Engine',
      gradient: 'from-agri-gold/15 to-amber-500/10',
      border: 'border-amber-200',
    },
    {
      icon: ShieldCheck,
      title: 'Foreign Material Screening',
      desc: 'Detect physical macro-contaminants including sand clumps, stones, and plastic twine to prevent dental damage and rumen impaction.',
      badge: 'High-Res Computer Vision',
      gradient: 'from-blue-500/10 to-indigo-500/15',
      border: 'border-blue-200',
    },
    {
      icon: Activity,
      title: 'ICAR & NRC Nutrition Engine',
      desc: 'Precision nutrient demand calculations tailored to body weight, daily milk yield, milk fat %, pregnancy stage, and species.',
      badge: 'ICAR 2013 Verified',
      gradient: 'from-teal-500/10 to-emerald-500/15',
      border: 'border-teal-200',
    },
    {
      icon: Layers,
      title: 'Zero-Hardware Risk Model',
      desc: '100% software-based multi-factor risk scoring without expensive sensors, monitoring feed batch expiration and storage integrity.',
      badge: 'Zero IoT Required',
      gradient: 'from-purple-500/10 to-pink-500/10',
      border: 'border-purple-200',
    },
    {
      icon: BotMessageSquare,
      title: 'Multilingual Dairy AI Chatbot',
      desc: 'Context-aware agricultural nutrition assistant answering feeding questions in English, Hindi, and Punjabi.',
      badge: 'EN • हिन्दी • ਪੰਜਾਬੀ',
      gradient: 'from-lime-500/15 to-agri-leaf/20',
      border: 'border-lime-200',
    },
  ];

  return (
    <AnimatedFarmBackground variant="pasture" showGrass={true} className="text-agri-dark selection:bg-agri-lime/40 selection:text-agri-forest">
      <div className="min-h-screen">
      
      {/* 3D HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center pt-8 pb-20 lg:pt-16 lg:pb-28 overflow-hidden">
        {/* Natural Farm Gradient Mesh Background with full dark mode support */}
        <div className="absolute inset-0 bg-gradient-to-br from-agri-cream/80 via-[#F0F5EC]/60 to-[#E5EDE0]/80 dark:from-[#06140B] dark:via-[#092012] dark:to-[#040E07] pointer-events-none transition-colors duration-300" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-agri-lime/20 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-agri-leaf/15 dark:bg-agri-leaf/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Mission, Headlines, CTAs */}
            <motion.div 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 text-left"
            >
              {/* Futuristic AgriTech Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-agri-forest text-agri-lime text-xs font-semibold shadow-md shadow-agri-forest/15 border border-agri-forest/80 mb-6">
                <span className="w-2 h-2 rounded-full bg-agri-lime animate-ping" />
                <Sparkles className="w-3.5 h-3.5 text-agri-lime" />
                <span>Next-Gen 3D AgriTech • Computer Vision & ICAR Analytics</span>
              </div>

              {/* Master Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-slate-100 tracking-tight leading-[1.12]">
                Smarter Nutrition.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-agri-forest via-agri-primary to-agri-leaf dark:from-emerald-400 dark:via-lime-400 dark:to-emerald-300">
                  Healthier Cattle.
                </span>{' '}
                Better Dairy Farming.
              </h1>

              {/* Master Supporting Text */}
              <p className="mt-6 text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed font-normal max-w-2xl">
                AI-powered insights for cattle feed quality, silage assessment, nutritional intelligence, and smarter farm management. Designed to eliminate guesswork with explainable Grad-CAM vision and least-cost ration balancing.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  to={isAuthenticated ? "/feed-analysis" : "/login"}
                  className="btn-agri-primary text-base py-3.5 px-7 shadow-lg shadow-agri-primary/25 group flex items-center justify-center gap-2.5"
                >
                  <Eye className="w-5 h-5 text-agri-lime group-hover:scale-110 transition-transform" />
                  <span>Analyze Feed</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to={isAuthenticated ? "/ration-planner" : "/register"}
                  className="btn-agri-lime text-base py-3.5 px-7 shadow-md shadow-agri-leaf/20 group flex items-center justify-center gap-2.5"
                >
                  <Scale className="w-5 h-5 text-agri-dark group-hover:rotate-12 transition-transform" />
                  <span>Explore Smart Nutrition</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="mt-10 pt-8 border-t border-slate-300/60 dark:border-emerald-900/50 grid grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-agri-forest dark:text-emerald-400">92%+</span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">CV Model Accuracy</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-agri-primary dark:text-lime-400">ICAR 2013</span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">Dairy Standards</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-agri-gold dark:text-amber-400">Zero IoT</span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">100% Software Driven</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: 3D Animated Articulated Cattle Hero Scene */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* 3D Backdrop Glow */}
                <div className="absolute -inset-2 bg-gradient-to-r from-agri-primary via-agri-leaf to-agri-lime rounded-3xl blur-2xl opacity-35 dark:opacity-20 animate-pulse-subtle" />

                {/* 3D Interactive Pasture & Articulated Cow Canvas */}
                <div className="relative rounded-3xl overflow-hidden border-2 border-white/90 dark:border-emerald-700/40 shadow-2xl shadow-agri-forest/25 dark:shadow-black/60 bg-gradient-to-b from-[#EBF5E5] to-[#D5E8CC] dark:from-[#0C2417] dark:to-[#06140C]">
                  <Cow3DScene
                    height="460px"
                    interactive={true}
                    showGround={true}
                    showParticles={true}
                    autoRotate={false}
                  />

                  {/* Overlaid Bottom Title */}
                  <div className="absolute bottom-4 left-4 right-4 text-agri-dark pointer-events-none">
                    <div className="flex items-center justify-between">
                      <div className="glass-card-dark px-3 py-1.5 rounded-xl border border-agri-lime/30 text-white">
                        <p className="text-[11px] font-semibold text-agri-lime flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5" /> Three.js 3D Articulated Rig
                        </p>
                        <h4 className="text-xs font-bold text-white">Holstein-Friesian Interactive Model</h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-agri-primary text-agri-lime font-bold text-[10px] tracking-wide border border-agri-lime/30 shadow-md">
                        3D LIVE PHYSICS
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Glassmorphism Card 1: Silage Preservation Index */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="absolute -top-6 -left-6 glass-card-dark p-3.5 rounded-2xl shadow-glass border border-agri-lime/30 text-white flex items-center gap-3 animate-float-slow max-w-[220px] z-20"
                >
                  <div className="w-10 h-10 rounded-xl bg-agri-lime/20 flex items-center justify-center text-agri-lime flex-shrink-0">
                    <Wheat className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-agri-lime font-bold">Silage Quality</p>
                    <p className="text-sm font-extrabold text-white">92% Preservation</p>
                    <p className="text-[10px] text-emerald-300">Grade: Excellent (No Mold)</p>
                  </div>
                </motion.div>

                {/* Floating Glassmorphism Card 2: Simplex Cost Savings */}
                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                  className="absolute -bottom-6 -right-6 glass-card p-3.5 rounded-2xl shadow-glass border border-white text-agri-dark flex items-center gap-3 animate-float-delayed max-w-[230px] z-20"
                >
                  <div className="w-10 h-10 rounded-xl bg-agri-primary/10 flex items-center justify-center text-agri-primary flex-shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-agri-primary font-bold">Ration Cost Optimization</p>
                    <p className="text-sm font-extrabold text-agri-forest">₹16.40 Saved / Day</p>
                    <p className="text-[10px] text-slate-500">100% ICAR Nutrient Met</p>
                  </div>
                </motion.div>

              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 3D VISUAL SHOWCASE TILES */}
      <section className="py-16 bg-white/70 dark:bg-[#07170E]/80 border-y border-agri-cream dark:border-emerald-900/40 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-agri-primary bg-agri-lime/30 px-3 py-1 rounded-full">
              Holistic Dairy Intelligence
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-agri-dark tracking-tight">
              From Forage Silos to Rumen Balance
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              High-resolution photographic computer vision combined with rigorous ruminant nutritional chemistry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Tile 1: Silage Fermentation */}
            <div className="glass-card rounded-2xl overflow-hidden card-3d-hover flex flex-col group">
              <div className="relative h-48 overflow-hidden bg-slate-900">
                <img
                  src="/assets/corn_silage.jpg"
                  alt="Corn Silage Fermentation Analysis"
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-agri-forest/90 text-agri-lime text-[11px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-md">
                  Silage Analytics
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-agri-dark">Corn Silage Quality Index</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    Evaluates moisture content, golden-green hue preservation, lactic acid fermentation integrity, and signs of Clostridia spoilage.
                  </p>
                </div>
                <Link
                  to="/silage-analysis"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-agri-primary group-hover:text-agri-forest transition-colors"
                >
                  <span>Analyze Silage Sample</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Tile 2: Murrah Buffalo & Cattle Management */}
            <div className="glass-card rounded-2xl overflow-hidden card-3d-hover flex flex-col group">
              <div className="relative h-48 overflow-hidden bg-slate-900">
                <img
                  src="/assets/murrah_buffalo.jpg"
                  alt="Indigenous Murrah Buffalo Precision Care"
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-agri-primary/90 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-md">
                  Indigenous Breeds
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-agri-dark">Cattle & Buffalo Profile Care</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    Tailored nutritional formulations for indigenous Murrah buffaloes, Gir, Sahiwal, and exotic crossbred cows based on fat yield (6.5%+ vs 4.0%).
                  </p>
                </div>
                <Link
                  to="/animals"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-agri-primary group-hover:text-agri-forest transition-colors"
                >
                  <span>Manage Herd Profiles</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Tile 3: Feed Ingredients Optimization */}
            <div className="glass-card rounded-2xl overflow-hidden card-3d-hover flex flex-col group">
              <div className="relative h-48 overflow-hidden bg-slate-900">
                <img
                  src="/assets/feed_ingredients.jpg"
                  alt="Feed Ingredients and Concentrates"
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-agri-gold/90 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-md">
                  Ration Formulator
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-agri-dark">SciPy Simplex Ration Planner</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    Combines green berseem, dry wheat straw, mustard cake, cottonseed, and mineral mixture to minimize daily feed expense mathematically.
                  </p>
                </div>
                <Link
                  to="/ration-planner"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-agri-primary group-hover:text-agri-forest transition-colors"
                >
                  <span>Formulate Balanced Diet</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CORE MODULES FEATURE GRID */}
      <section className="py-20 bg-[#FAF8F5] dark:bg-[#051108] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-agri-forest bg-agri-cream border border-agri-gold/30 px-3 py-1 rounded-full">
              6 Core Scientific Pillars
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-agri-dark tracking-tight">
              Precision AgriTech Nutrition Architecture
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Built strictly on peer-reviewed animal science, ICAR (2013) dairy standards, and computer vision explainability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="glass-card p-6 rounded-2xl border border-white hover:border-agri-leaf/60 transition-all card-3d-hover flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-agri-primary to-agri-forest text-agri-lime flex items-center justify-center font-bold shadow-md shadow-agri-forest/15">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold text-agri-forest bg-agri-cream border border-agri-gold/30 px-2.5 py-1 rounded-full">
                        {f.badge}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-agri-dark mb-2">{f.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-br from-agri-forest via-[#164D34] to-agri-dark text-white">
        <div className="absolute inset-0 bg-[radial-gradient(#B7DB78_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agri-lime/20 text-agri-lime text-xs font-semibold mb-4 border border-agri-lime/30">
            <Award className="w-4 h-4" /> Ready for Commercial & Progressive Dairy Farms
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Elevate Dairy Health & Milk Yield with Precision Nutrition
          </h2>
          <p className="mt-4 text-sm sm:text-base text-agri-cream/90 max-w-2xl mx-auto leading-relaxed">
            Free from expensive sensor hardware. Designed specifically for Indian dairy farmers, gaushalas, and veterinary extension specialists.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="btn-agri-lime text-base py-3 px-8 shadow-xl"
            >
              <span>Create Your Farm Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-all"
            >
              <span>Farmer Login</span>
            </Link>
          </div>
        </div>
      </section>

      </div>
    </AnimatedFarmBackground>
  );
};
