import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Scale,
  Sparkles,
  Users,
  CheckCircle,
  AlertTriangle,
  Info,
  RefreshCw,
  Plus,
  Trash2,
  DollarSign,
  Calculator,
  TrendingDown,
  Award,
  Zap,
} from 'lucide-react';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';
import FeedIngredient3D from '../components/3d/FeedIngredient3D';

export const RationPlannerView = () => {
  const { t } = useLanguage();

  const [animals, setAnimals] = useState([]);
  const [selectedAnimalId, setSelectedAnimalId] = useState('');
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [targetNutrients, setTargetNutrients] = useState(null);
  const [standardFeeds, setStandardFeeds] = useState([]);

  // Active ration ingredients list: [{ feedId, name, category, dryMatter, crudeProtein, tdn, typicalCostPerKg, quantityFreshKg }]
  const [rationItems, setRationItems] = useState([]);

  const [optimizing, setOptimizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [planSaved, setPlanSaved] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [animalsRes, feedsRes] = await Promise.all([
        axios.get('/api/v1/animals'),
        axios.get('/api/v1/nutrition/standard-ingredients'),
      ]);

      if (feedsRes.data.success) {
        setStandardFeeds(feedsRes.data.ingredients || []);
      }

      if (animalsRes.data.success && animalsRes.data.animals?.length > 0) {
        setAnimals(animalsRes.data.animals);
        const first = animalsRes.data.animals[0];
        setSelectedAnimalId(first._id);
        setSelectedAnimal(first);
        setTargetNutrients(first.nutritionalRequirements || null);

        // Pre-populate with typical starter ration
        setupDefaultRation(feedsRes.data.ingredients || []);
      }
    } catch (err) {
      console.error('Error fetching ration planner data:', err);
    }
  };

  const setupDefaultRation = (feeds) => {
    const silage = feeds.find((f) => f.id === 'corn_silage_good');
    const straw = feeds.find((f) => f.id === 'wheat_straw');
    const conc = feeds.find((f) => f.id === 'commercial_cattle_feed_20');
    const cake = feeds.find((f) => f.id === 'mustard_cake');
    const minerals = feeds.find((f) => f.id === 'mineral_mixture');

    const defaultItems = [
      silage ? { ...silage, quantityFreshKg: 20 } : null,
      straw ? { ...straw, quantityFreshKg: 4 } : null,
      conc ? { ...conc, quantityFreshKg: 4 } : null,
      cake ? { ...cake, quantityFreshKg: 1.5 } : null,
      minerals ? { ...minerals, quantityFreshKg: 0.1 } : null,
    ].filter(Boolean);

    setRationItems(defaultItems);
  };

  const handleAnimalSelect = async (e) => {
    const id = e.target.value;
    setSelectedAnimalId(id);
    const found = animals.find((a) => a._id === id);
    if (found) {
      setSelectedAnimal(found);
      setTargetNutrients(found.nutritionalRequirements || null);
    }
  };

  // Run Real-Time Recalculation whenever rationItems change
  useEffect(() => {
    if (rationItems.length > 0 && targetNutrients) {
      recalculateBalance();
    }
  }, [rationItems, targetNutrients]);

  const recalculateBalance = async () => {
    try {
      const res = await axios.post('/api/v1/nutrition/evaluate-balance', {
        targets: targetNutrients,
        allocatedIngredients: rationItems,
      });
      if (res.data.success) {
        setEvaluation(res.data.evaluation);
      }
    } catch (err) {}
  };

  // SciPy Linear Programming Least-Cost Optimizer Call
  const handleRunOptimizer = async () => {
    try {
      setOptimizing(true);
      setPlanSaved(false);

      const res = await axios.post('/api/v1/nutrition/optimize-ration', {
        animalId: selectedAnimalId,
        customTargets: targetNutrients,
        availableIngredients: standardFeeds,
      });

      if (res.data.success && res.data.optimized) {
        const opt = res.data.optimized;
        if (opt.status === 'optimal' && opt.allocatedIngredients?.length > 0) {
          setRationItems(opt.allocatedIngredients);
          if (opt.evaluation) {
            setEvaluation(opt.evaluation);
          }
          // Trigger victory celebratory confetti
          try {
            confetti({
              particleCount: 60,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#1E6B45', '#78B85A', '#B7DB78', '#C6A76A'],
            });
          } catch (e) {}
        } else if (opt.status === 'infeasible') {
          alert(opt.message || 'Optimization infeasible with current bounds.');
        }
      }
    } catch (err) {
      alert('Error running optimization solver.');
    } finally {
      setOptimizing(false);
    }
  };

  const handleQuantityChange = (index, value) => {
    const val = Math.max(0, parseFloat(value) || 0);
    const updated = [...rationItems];
    updated[index].quantityFreshKg = val;
    setRationItems(updated);
  };

  const handleRemoveItem = (index) => {
    const updated = rationItems.filter((_, i) => i !== index);
    setRationItems(updated);
  };

  const handleAddIngredient = (feedId) => {
    const feed = standardFeeds.find((f) => f.id === feedId);
    if (feed && !rationItems.some((r) => r.id === feed.id)) {
      setRationItems([...rationItems, { ...feed, quantityFreshKg: 2 }]);
    }
  };

  const handleSavePlan = async () => {
    try {
      setSaving(true);
      const res = await axios.post('/api/v1/nutrition/ration-plans', {
        animalId: selectedAnimalId,
        planName: `Daily Diet - ${selectedAnimal?.name} (${new Date().toLocaleDateString()})`,
        targetNutrients,
        ingredientsAllocated: rationItems,
        optimizationMethod: 'scipy_linear_programming',
      });
      if (res.data.success) {
        setPlanSaved(true);
      }
    } catch (err) {
      alert('Error saving ration plan.');
    } finally {
      setSaving(false);
    }
  };

  const summary = evaluation?.summary || {
    totalFreshKg: 0,
    totalDmKg: 0,
    totalCpGrams: 0,
    totalTdnKg: 0,
    totalCostPerDay: 0,
    roughageConcentrateRatio: '60:40',
    roughagePercent: 60,
  };

  const deltas = evaluation?.deltas || {
    dmiDelta: 0,
    cpDelta: 0,
    tdnDelta: 0,
  };

  return (
    <AnimatedFarmBackground variant="grains">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <Scale className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('ration.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed font-medium">
            {t('ration.subtitle')} SciPy HiGHS Simplex Linear Programming optimizer for mathematically balanced least-cost daily feeding.
          </p>
        </div>

        <button
          onClick={handleRunOptimizer}
          disabled={optimizing}
          className="btn-agri-lime text-xs py-2.5 px-5 shadow-md flex items-center gap-2 self-start md:self-auto"
        >
          {optimizing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-agri-dark" />
              <span>Solving Simplex Program...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-agri-dark" />
              <span>SciPy Auto-Optimize Diet</span>
            </>
          )}
        </button>
      </div>

      {/* Target Cattle Selector Bar */}
      <div className="glass-card p-5 rounded-3xl border border-white shadow-glass flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-agri-forest to-agri-primary text-agri-lime flex items-center justify-center font-bold shadow-xs">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black text-agri-dark block">Target Animal Profile</span>
            <span className="text-xs text-slate-500 font-medium">
              {selectedAnimal?.breed} • Weight: {selectedAnimal?.bodyWeightKg}kg • Milk: {selectedAnimal?.dailyMilkYieldKg} L/day ({selectedAnimal?.milkFatPercentage}% Fat)
            </span>
          </div>
        </div>

        <select
          value={selectedAnimalId}
          onChange={handleAnimalSelect}
          className="w-full sm:w-80 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-bold focus:outline-none focus:ring-2 focus:ring-agri-primary/20 shadow-xs"
        >
          {animals.map((a) => (
            <option key={a._id} value={a._id}>
              {a.tagId} - {a.name} ({a.dailyMilkYieldKg} L/day)
            </option>
          ))}
        </select>
      </div>

      {/* Two Column Layout: Feed Mix Table on Left, Live Nutritional Balance on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Interactive Feed Mix Table */}
        <div className="lg:col-span-7 glass-card rounded-3xl border border-white shadow-glass p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-black text-agri-dark">Feeding Ingredients Formulation</h3>
              <p className="text-xs text-slate-500 font-medium">Adjust fresh kg quantities or add feeds from the ICAR catalog</p>
            </div>

            {/* Quick add dropdown */}
            <select
              onChange={(e) => {
                if (e.target.value) handleAddIngredient(e.target.value);
                e.target.value = '';
              }}
              className="text-xs font-bold text-agri-forest bg-agri-cream border border-agri-gold/40 px-3.5 py-2 rounded-xl cursor-pointer shadow-xs"
            >
              <option value="">+ Add Ingredient...</option>
              {standardFeeds.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} (₹{f.typicalCostPerKg}/kg)
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-agri-cream/60 text-agri-forest font-bold border-b border-agri-gold/30 rounded-t-xl">
                <tr>
                  <th className="py-3 px-3 rounded-l-xl">Ingredient</th>
                  <th className="py-3 px-2">Category</th>
                  <th className="py-3 px-2 text-center">Fresh (kg)</th>
                  <th className="py-3 px-2 text-right">Rate</th>
                  <th className="py-3 px-2 text-right">Daily Cost</th>
                  <th className="py-3 px-2 text-center rounded-r-xl"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {rationItems.map((item, i) => {
                  const rate = item.typicalCostPerKg || item.costPerKg || 0;
                  const cost = (item.quantityFreshKg * rate).toFixed(1);
                  return (
                    <tr key={item.id || i} className="hover:bg-agri-cream/30 transition-colors">
                      <td className="py-3 px-3 font-bold text-agri-dark">
                        {item.name || item.feedName}
                      </td>
                      <td className="py-3 px-2 text-[10px] uppercase font-bold text-slate-400">
                        {item.category.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="40"
                          value={item.quantityFreshKg}
                          onChange={(e) => handleQuantityChange(i, e.target.value)}
                          className="w-18 px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs text-center font-bold text-agri-dark focus:ring-2 focus:ring-agri-primary/20 shadow-xs"
                        />
                      </td>
                      <td className="py-3 px-2 text-right text-slate-500 font-medium">
                        ₹{rate}
                      </td>
                      <td className="py-3 px-2 text-right font-black text-agri-forest">
                        ₹{cost}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(i)}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <button
              onClick={handleSavePlan}
              disabled={saving || rationItems.length === 0}
              className="btn-agri-primary text-xs py-2.5 px-4 shadow-sm flex items-center gap-2"
            >
              <CheckCircle className="w-3.5 h-3.5 text-agri-lime" />
              <span>{saving ? 'Saving...' : planSaved ? 'Plan Saved ✓' : 'Save as Active Ration Plan'}</span>
            </button>

            <div className="text-right">
              <span className="text-[11px] text-slate-500 font-medium block">Total Daily Ration Bulk</span>
              <span className="text-sm font-black text-agri-dark">{summary.totalFreshKg} kg fresh</span>
            </div>
          </div>

          {/* 3D Grains Specimen Card */}
          <FeedIngredient3D type="corn" height="200px" title="3D Grains & Maize Physical Specimen" />
        </div>

        {/* Right: Nutritional Balance Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card rounded-3xl border border-white shadow-glass p-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-agri-dark">Live Nutritional Delivery</h3>
                <p className="text-xs text-slate-500 font-medium">ICAR requirement vs formulated ration</p>
              </div>

              <div className="text-right">
                <span className="text-xs font-black text-agri-forest bg-agri-cream px-3 py-1.5 rounded-xl border border-agri-gold/40 shadow-xs inline-block">
                  ₹{summary.totalCostPerDay} / day
                </span>
              </div>
            </div>

            {/* Dry Matter Intake Balance */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="font-bold text-agri-dark">Dry Matter Intake (DMI)</span>
                <span className="font-bold text-agri-forest">
                  {summary.totalDmKg} / {targetNutrients?.dmiKg} kg
                </span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    Math.abs(deltas.dmiDelta) < 1.0 ? 'bg-gradient-to-r from-agri-primary to-agri-leaf' : 'bg-amber-500'
                  }`}
                  style={{
                    width: `${Math.min(100, (summary.totalDmKg / (targetNutrients?.dmiKg || 12)) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-500 font-medium block">
                {deltas.dmiDelta >= 0 ? `+${deltas.dmiDelta} kg surplus` : `${deltas.dmiDelta} kg deficit`}
              </span>
            </div>

            {/* Crude Protein Balance */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="font-bold text-agri-dark">Crude Protein (CP)</span>
                <span className="font-bold text-agri-forest">
                  {summary.totalCpGrams} / {targetNutrients?.cpGrams} g
                </span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    deltas.cpDelta >= 0 ? 'bg-gradient-to-r from-agri-primary to-agri-leaf' : 'bg-rose-500'
                  }`}
                  style={{
                    width: `${Math.min(100, (summary.totalCpGrams / (targetNutrients?.cpGrams || 1400)) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-500 font-medium block">
                {deltas.cpDelta >= 0 ? `+${deltas.cpDelta} g surplus` : `${deltas.cpDelta} g deficit`}
              </span>
            </div>

            {/* Energy (TDN) Balance */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="font-bold text-agri-dark">Energy (TDN)</span>
                <span className="font-bold text-agri-forest">
                  {summary.totalTdnKg} / {targetNutrients?.tdnKg} kg
                </span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    deltas.tdnDelta >= 0 ? 'bg-gradient-to-r from-agri-primary to-agri-leaf' : 'bg-rose-500'
                  }`}
                  style={{
                    width: `${Math.min(100, (summary.totalTdnKg / (targetNutrients?.tdnKg || 7)) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-500 font-medium block">
                {deltas.tdnDelta >= 0 ? `+${deltas.tdnDelta} kg surplus` : `${deltas.tdnDelta} kg deficit`}
              </span>
            </div>

            {/* Roughage:Concentrate Ratio Box */}
            <div className="p-3.5 rounded-2xl bg-agri-cream/60 border border-agri-gold/30 flex items-center justify-between text-xs">
              <div>
                <span className="font-black text-agri-forest block">Roughage : Concentrate</span>
                <span className="text-[11px] text-slate-600 font-medium">Rumen Acidosis Prevention Standard (&gt;60% roughage)</span>
              </div>
              <span
                className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                  summary.roughagePercent >= 55
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}
              >
                {summary.roughageConcentrateRatio}
              </span>
            </div>

            {/* Warnings list */}
            {evaluation?.warnings?.length > 0 && (
              <div className="space-y-2">
                {evaluation.warnings.map((w, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 font-medium"
                  >
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </AnimatedFarmBackground>
  );
};
