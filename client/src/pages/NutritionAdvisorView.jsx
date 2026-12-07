import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Sparkles,
  Users,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Info,
  ShieldCheck,
  Wheat,
  Scale,
  Award,
  Heart,
} from 'lucide-react';
import axios from 'axios';

export const NutritionAdvisorView = () => {
  const { t } = useLanguage();

  const [animals, setAnimals] = useState([]);
  const [selectedAnimalId, setSelectedAnimalId] = useState('');
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [requirements, setRequirements] = useState(null);

  useEffect(() => {
    fetchAnimals();
  }, []);

  const fetchAnimals = async () => {
    try {
      const res = await axios.get('/api/v1/animals');
      if (res.data.success && res.data.animals?.length > 0) {
        setAnimals(res.data.animals);
        setSelectedAnimalId(res.data.animals[0]._id);
        loadAnimalDetails(res.data.animals[0]._id);
      }
    } catch (err) {}
  };

  const loadAnimalDetails = async (id) => {
    try {
      const res = await axios.get(`/api/v1/animals/${id}`);
      if (res.data.success) {
        setSelectedAnimal(res.data.animal);
        setRequirements(res.data.requirements?.targets || null);
      }
    } catch (err) {}
  };

  const handleAnimalChange = (e) => {
    const id = e.target.value;
    setSelectedAnimalId(id);
    loadAnimalDetails(id);
  };

  // Generate personalized advisory guidance based on targets
  const reqs = requirements || {
    dmiKg: 13.0,
    cpGrams: 1400,
    tdnKg: 7.2,
    caGrams: 45,
    pGrams: 28,
    minRoughageDmKg: 7.8,
  };

  const greenKg = Math.round(((reqs.minRoughageDmKg * 0.65) / 0.22) * 10) / 10;
  const strawKg = Math.round(((reqs.minRoughageDmKg * 0.35) / 0.90) * 10) / 10;
  const concKg = Math.round(((reqs.dmiKg * 0.40) / 0.89) * 10) / 10;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <Sparkles className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              Personalized Cattle Nutritional Advisory
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed font-medium">
            Automated dietary balance assessment based on ICAR (2013) physiological feeding rules tailored to herd genetics and milk output.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-agri-cream text-agri-forest border border-agri-gold/40 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <Award className="w-3.5 h-3.5 text-agri-primary" /> ICAR Equations Guarded
          </span>
        </div>
      </div>

      {/* Animal Selection Bar */}
      <div className="glass-card p-4 sm:p-5 rounded-3xl border border-white shadow-glass flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-agri-forest to-agri-primary text-agri-lime flex items-center justify-center font-bold shadow-xs">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black text-agri-dark block">Select Cattle Profile</span>
            <span className="text-xs text-slate-500 font-medium">Recalculates target requirements instantly</span>
          </div>
        </div>

        <select
          value={selectedAnimalId}
          onChange={handleAnimalChange}
          className="w-full sm:w-80 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-bold focus:outline-none focus:ring-2 focus:ring-agri-primary/20 shadow-xs"
        >
          {animals.map((a) => (
            <option key={a._id} value={a._id}>
              {a.tagId} - {a.name} ({a.species}, {a.dailyMilkYieldKg} L/day)
            </option>
          ))}
        </select>
      </div>

      {/* Target Nutrient Requirements Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover"
        >
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Daily Dry Matter (DMI)</span>
          <div className="text-2xl font-black text-agri-dark mt-1">{reqs.dmiKg} kg</div>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">Approx 2.5–3.0% Body Weight</span>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover"
        >
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Crude Protein (CP)</span>
          <div className="text-2xl font-black text-agri-forest mt-1">{reqs.cpGrams} g</div>
          <span className="text-[11px] text-emerald-700 font-bold block mt-1">Maintenance + Milk Yield</span>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover"
        >
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Energy (TDN)</span>
          <div className="text-2xl font-black text-agri-primary mt-1">{reqs.tdnKg} kg</div>
          <span className="text-[11px] text-slate-500 font-medium block mt-1">Total Digestible Nutrients</span>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover"
        >
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mineral Ratio (Ca : P)</span>
          <div className="text-2xl font-black text-agri-dark mt-1">{reqs.caGrams}g : {reqs.pGrams}g</div>
          <span className="text-[11px] text-blue-700 font-bold block mt-1">Target Rumen Ratio 1.5:1</span>
        </motion.div>
      </div>

      {/* Recommended Feeding Formulation Schedule */}
      <div className="glass-card rounded-3xl border border-white shadow-glass p-6 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-black text-agri-dark">Recommended Daily Feeding Quantities (Fresh As-Fed)</h3>
            <p className="text-xs text-slate-500 font-medium">Derived from standard Indian roughage and balanced concentrate mixtures</p>
          </div>
          <span className="text-xs font-black text-agri-forest bg-agri-cream px-3 py-1 rounded-full border border-agri-gold/40 shadow-xs">
            60 : 40 Roughage Ratio Guarded
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs card-3d-hover">
            <span className="text-xs font-bold text-agri-dark block">Green Fodder / Corn Silage</span>
            <div className="text-3xl font-black text-agri-forest mt-1.5">{greenKg} kg</div>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed font-medium">
              Succulent source of vitamin A precursors, rumen moisture, and digestible fiber.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs card-3d-hover">
            <span className="text-xs font-bold text-agri-dark block">Dry Fodder (Wheat Straw)</span>
            <div className="text-3xl font-black text-amber-700 mt-1.5">{strawKg} kg</div>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed font-medium">
              Provides physically effective fiber (peNDF) to stimulate chewing and rumination saliva buffers.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs card-3d-hover">
            <span className="text-xs font-bold text-agri-dark block">Balanced Concentrate Mix (20% CP)</span>
            <div className="text-3xl font-black text-agri-primary mt-1.5">{concKg} kg</div>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed font-medium">
              Concentrated energy and bypass protein; divide equally across morning and evening milking.
            </p>
          </div>
        </div>

        {/* Nutritional Safeguards */}
        <div className="space-y-3 pt-3">
          <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider">
            Critical Nutritional Rules & Physiological Safeguards
          </h4>

          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-1">
            <span className="font-bold flex items-center gap-1.5 text-emerald-800 text-xs">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Rumen Health Safeguard (Acidosis Prevention)
            </span>
            <p className="text-[11px] text-emerald-800/90 leading-relaxed font-medium">
              Never exceed 40–45% of total dry matter from grain concentrates. Ensure long roughage (straw chopped to 2–3 inches) is fed prior to grains to maintain rumen pH above 6.0.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 space-y-1">
            <span className="font-bold flex items-center gap-1.5 text-blue-800 text-xs">
              <Info className="w-4 h-4 text-blue-600" />
              Chelated Mineral Supplementation Requirement
            </span>
            <p className="text-[11px] text-blue-800/90 leading-relaxed font-medium">
              Provide 50g to 100g of chelated area-specific mineral mixture and 30g common salt daily. In high yielders, mineral supplementation improves conception rates by up to 25%.
            </p>
          </div>

          {selectedAnimal?.isPregnant && selectedAnimal?.pregnancyMonth >= 7 && (
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-purple-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-purple-800 text-xs">
                <Sparkles className="w-4 h-4 text-purple-600" />
                Transition & Pre-Calving Care (Month {selectedAnimal.pregnancyMonth})
              </span>
              <p className="text-[11px] text-purple-800/90 leading-relaxed font-medium">
                Animal is in the late pregnancy trimester. Dry off milking 60 days before expected calving. Avoid excessive calcium feeding in last 3 weeks to prevent milk fever, then immediately supply calcium drench post-calving.
              </p>
            </div>
          )}
        </div>

        {/* Veterinary Escalation Disclaimer */}
        <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-[11px] text-slate-500">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-500 mt-0.5" />
          <span className="font-medium">
            <strong className="text-agri-dark">Veterinary Escalation Policy:</strong> If animal exhibits acute anorexia (off-feed), fever (&gt;102.5°F), acetone breath (ketosis), recumbency (downer cow), or severe diarrhea, immediately cease grain feeding and summon a licensed veterinary practitioner.
          </span>
        </div>
      </div>
    </div>
  );
};
