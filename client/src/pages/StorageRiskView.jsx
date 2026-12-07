import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Warehouse,
  CheckCircle,
  AlertTriangle,
  Info,
  Thermometer,
  CloudRain,
  Wind,
  ShieldCheck,
  RefreshCw,
  Clock,
  Award,
} from 'lucide-react';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';

export const StorageRiskView = () => {
  const { t } = useLanguage();

  const [batches, setBatches] = useState([]);
  const [formData, setFormData] = useState({
    batchId: '',
    storageType: 'bunker_silo',
    storageDurationDays: 45,
    approxTemperatureC: 30,
    approxHumidityPercent: 68,
    ventilationCondition: 'moderate_ventilation',
    rainWaterExposure: false,
    packagingCondition: 'covered_intact_tarp',
    silageSealingIntact: true,
    daysSinceOpened: 10,
    visibleIssues: [],
  });

  const [loading, setLoading] = useState(false);
  const [assessment, setAssessment] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchBatches();
    fetchHistory();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await axios.get('/api/v1/feed-batches');
      if (res.data.success) {
        setBatches(res.data.batches || []);
      }
    } catch (err) {}
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/api/v1/storage-risk');
      if (res.data.success) {
        setHistory(res.data.assessments || []);
        if (res.data.assessments?.length > 0) {
          setAssessment(res.data.assessments[0]);
        }
      }
    } catch (err) {}
  };

  const handleIssueToggle = (issue) => {
    const list = formData.visibleIssues;
    if (list.includes(issue)) {
      setFormData({ ...formData, visibleIssues: list.filter((i) => i !== issue) });
    } else {
      setFormData({ ...formData, visibleIssues: [...list, issue] });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post('/api/v1/storage-risk/evaluate', formData);
      if (res.data.success) {
        setAssessment(res.data.assessment);
        fetchHistory();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error running storage evaluation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedFarmBackground variant="humidity">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <Warehouse className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('storage.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed font-medium">
            {t('storage.subtitle')} Predictive multi-factor aerobic deterioration and mold vulnerability scoring without physical sensors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-agri-cream text-agri-forest border border-agri-gold/40 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-agri-primary" /> Zero Hardware IoT Required
          </span>
        </div>
      </div>

      {/* Zero IoT Sensor Disclaimer */}
      <div className="glass-card-cream p-4 rounded-2xl border border-agri-gold/30 text-agri-dark text-xs flex items-start gap-3 shadow-xs">
        <Award className="w-5 h-5 flex-shrink-0 text-agri-gold mt-0.5" />
        <div className="leading-relaxed font-medium">
          <span className="font-bold text-agri-forest block mb-0.5">Software-Only Assessment Standard</span>
          This module is 100% software-based and does NOT depend on IoT devices or physical telemetry sensors. It applies multi-factor rule models across farmer-reported storage durations, structural containment, and ambient environmental conditions.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Storage Evaluation Form (Left Column) */}
        <div className="lg:col-span-6 glass-card rounded-3xl border border-white shadow-glass p-6 space-y-5">
          <h2 className="text-xs font-black text-agri-forest uppercase tracking-wider flex items-center gap-2">
            <Warehouse className="w-4 h-4 text-agri-primary" />
            <span>Storage Facility & Environment Parameters</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">
                  Storage Structure *
                </label>
                <select
                  value={formData.storageType}
                  onChange={(e) => setFormData({ ...formData, storageType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                >
                  <option value="bunker_silo">Bunker Silo (Concrete)</option>
                  <option value="pit_silo">Underground Pit Silo</option>
                  <option value="silo_bag">Silo Bag (Plastic)</option>
                  <option value="covered_shed">Covered Feed Shed</option>
                  <option value="gunny_bags_indoor">Gunny Bags on Pallets</option>
                  <option value="open_air_stack">Open Air Stack (Uncovered)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">
                  Storage Duration (Days) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.storageDurationDays}
                  onChange={(e) => setFormData({ ...formData, storageDurationDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">
                  Approx Temp (°C)
                </label>
                <input
                  type="number"
                  min="-10"
                  max="60"
                  value={formData.approxTemperatureC}
                  onChange={(e) => setFormData({ ...formData, approxTemperatureC: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">
                  Relative Humidity (%)
                </label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={formData.approxHumidityPercent}
                  onChange={(e) => setFormData({ ...formData, approxHumidityPercent: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">
                  Ventilation Quality
                </label>
                <select
                  value={formData.ventilationCondition}
                  onChange={(e) => setFormData({ ...formData, ventilationCondition: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                >
                  <option value="well_ventilated">Well Ventilated / Draft</option>
                  <option value="moderate_ventilation">Moderate Ventilation</option>
                  <option value="poor_stagnant">Poor / Stagnant Air</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1">
                  Packaging / Tarp Condition
                </label>
                <select
                  value={formData.packagingCondition}
                  onChange={(e) => setFormData({ ...formData, packagingCondition: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium shadow-xs"
                >
                  <option value="hermetically_sealed">Hermetically Sealed</option>
                  <option value="covered_intact_tarp">Covered with Intact Tarp</option>
                  <option value="partially_torn_cover">Partially Torn / Punctured</option>
                  <option value="completely_exposed">Completely Exposed</option>
                </select>
              </div>
            </div>

            {/* Checkboxes: Rain exposure & Silage Seal */}
            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-agri-dark">
              <label className="flex items-center gap-2.5 cursor-pointer p-2 rounded-xl bg-agri-cream/40 border border-agri-gold/20">
                <input
                  type="checkbox"
                  checked={formData.rainWaterExposure}
                  onChange={(e) => setFormData({ ...formData, rainWaterExposure: e.target.checked })}
                  className="w-4 h-4 text-agri-primary rounded"
                />
                <span className="font-bold">Has feed been exposed to rain or roof water leakage?</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer p-2 rounded-xl bg-agri-cream/40 border border-agri-gold/20">
                <input
                  type="checkbox"
                  checked={formData.silageSealingIntact}
                  onChange={(e) => setFormData({ ...formData, silageSealingIntact: e.target.checked })}
                  className="w-4 h-4 text-agri-primary rounded"
                />
                <span className="font-bold">Is plastic silage anaerobic seal currently intact?</span>
              </label>
            </div>

            {/* Visible Issues Checklist */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-agri-dark mb-2">
                Observed Physical Storage Defects
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'condensation_droplets', label: 'Moisture Condensation' },
                  { id: 'warm_spots', label: 'Hot / Warm Pockets' },
                  { id: 'rodent_activity', label: 'Rodent / Pest Damage' },
                  { id: 'sour_smell', label: 'Pungent / Rotten Odor' },
                ].map((item) => (
                  <label key={item.id} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer shadow-xs">
                    <input
                      type="checkbox"
                      checked={formData.visibleIssues.includes(item.id)}
                      onChange={() => handleIssueToggle(item.id)}
                      className="w-3.5 h-3.5 text-agri-primary rounded"
                    />
                    <span className="text-[11px] font-bold text-slate-700">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-agri-primary w-full py-3.5 text-xs font-bold uppercase tracking-wider disabled:opacity-50 shadow-md shadow-agri-primary/25"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-agri-lime" />
                  <span>Computing Spoilage Index...</span>
                </>
              ) : (
                <>
                  <Warehouse className="w-4 h-4 text-agri-lime" />
                  <span>{t('storage.evaluateBtn')}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Storage Evaluation Result Card (Right Column) */}
        <div className="lg:col-span-6 space-y-4">
          {assessment ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card rounded-3xl border border-white shadow-glass p-6 sm:p-7 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                    Diagnostic Score: {assessment.riskScore} / 100
                  </span>
                  <h3 className="text-xl font-black text-agri-dark mt-1 capitalize">
                    {assessment.riskCategory} Spoilage Risk
                  </h3>
                </div>

                <span
                  className={`text-xs font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-xs ${
                    assessment.riskCategory === 'low'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : assessment.riskCategory === 'moderate'
                      ? 'bg-blue-100 text-blue-800 border border-blue-300'
                      : assessment.riskCategory === 'high'
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}
                >
                  {assessment.riskCategory} Risk
                </span>
              </div>

              {/* Inspection Frequency Alert Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-agri-cream to-[#ECE7D5] border border-agri-gold/40 flex items-center justify-between text-xs shadow-xs">
                <div>
                  <span className="font-black text-agri-forest block">
                    {t('storage.inspectionFreq')}
                  </span>
                  <span className="text-[11px] text-slate-600 font-medium">Derived from multi-factor aerotolerance model</span>
                </div>
                <span className="font-black text-agri-forest bg-white px-3.5 py-1.5 rounded-xl border border-agri-gold/30 shadow-xs">
                  {assessment.suggestedInspectionFrequency}
                </span>
              </div>

              {/* Storage Warnings */}
              {assessment.warnings?.length > 0 && (
                <div>
                  <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                    Identified Storage Vulnerabilities
                  </h4>
                  <div className="space-y-2">
                    {assessment.warnings.map((w, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 font-medium shadow-xs"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Farmer Practices */}
              {assessment.recommendations?.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                    Actionable Preventative Measures
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {assessment.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-agri-cream/40 border border-agri-gold/20">
                        <CheckCircle className="w-4 h-4 text-agri-primary flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full min-h-[380px] glass-card rounded-3xl border-2 border-dashed border-slate-300/80 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-agri-cream text-agri-forest flex items-center justify-center mb-4 shadow-xs">
                <Warehouse className="w-8 h-8 text-agri-forest/70" />
              </div>
              <h3 className="text-base font-bold text-agri-dark">Awaiting Storage Risk Evaluation</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1.5 font-medium leading-relaxed">
                Fill in the facility condition checklist on the left to compute potential spoilage risks and recommended inspection schedules.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
    </AnimatedFarmBackground>
  );
};
