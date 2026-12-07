import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Wheat,
  UploadCloud,
  CheckCircle,
  AlertTriangle,
  Info,
  RefreshCw,
  Layers,
  Thermometer,
  X,
  FileCheck,
  Cpu,
  Scan,
  ShieldCheck,
  Flame,
  Droplet,
} from 'lucide-react';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';
import FeedIngredient3D from '../components/3d/FeedIngredient3D';
import ScanningAnimation from '../components/3d/ScanningAnimation';

export const SilageAnalysisView = () => {
  const { t } = useLanguage();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [sampleName, setSampleName] = useState('Corn Silage Bunker Face');
  const [phValue, setPhValue] = useState('4.0');
  const [odorType, setOdorType] = useState('pleasant_lactic');
  const [colorDescription, setColorDescription] = useState('Golden-Green');
  const [batchId, setBatchId] = useState('');
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [showGradCam, setShowGradCam] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await axios.get('/api/v1/feed-batches?category=silage');
      if (res.data.success) {
        setBatches(res.data.batches || []);
      }
    } catch (err) {}
  };

  const handleFileChange = (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, JPEG, PNG, or WEBP image.');
      return;
    }
    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setIsScanning(true);
    setTimeout(() => setIsScanning(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please upload a silage photograph.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setIsScanning(true);

      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('sampleName', sampleName);
      formData.append('phValue', phValue);
      formData.append('odorType', odorType);
      formData.append('colorDescription', colorDescription);
      if (batchId) formData.append('batchId', batchId);

      const res = await axios.post('/api/v1/assessments/silage-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setResult(res.data.assessment);
        if (res.data.assessment.gradCamImageUrl) {
          setShowGradCam(true);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error executing silage quality assessment.');
    } finally {
      setLoading(false);
      setIsScanning(false);
    }
  };

  return (
    <AnimatedFarmBackground variant="silage">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <Wheat className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('silage.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            {t('silage.subtitle')} Comprehensive evaluation of lactic fermentation, aerobic deterioration, moisture, and pH stability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-agri-cream text-agri-forest border border-agri-gold/40 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <Thermometer className="w-3.5 h-3.5 text-agri-primary" /> Fermentation Analyzer
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Silage Upload & Sensory Input Form */}
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={handleSubmit} className="glass-card p-6 rounded-3xl border border-white shadow-glass space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold text-agri-forest uppercase tracking-wider flex items-center gap-2">
                <Scan className="w-4 h-4 text-agri-primary" />
                Silage Image & Fermentation Parameters
              </h2>
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl('');
                    setIsScanning(false);
                  }}
                  className="text-[11px] text-rose-600 hover:text-rose-700 font-bold"
                >
                  Clear Image
                </button>
              )}
            </div>

            {/* Dropzone with Scanner Animation */}
            <div
              className={`relative border-2 border-dashed rounded-2xl p-4 text-center transition-all overflow-hidden ${
                previewUrl
                  ? 'border-agri-leaf bg-agri-cream/20'
                  : 'border-slate-300 hover:border-agri-primary bg-agri-surface'
              }`}
            >
              {previewUrl ? (
                <div className="relative group">
                  <ScanningAnimation active={loading || isScanning} className="rounded-xl overflow-hidden shadow-inner bg-slate-900">
                    <img
                      src={previewUrl}
                      alt="Silage Preview"
                      className="w-full h-52 object-cover object-center"
                    />
                  </ScanningAnimation>
                  <p className="text-[11px] text-slate-500 mt-2 truncate font-medium">
                    {selectedFile?.name} ({(selectedFile?.size / (1024 * 1024)).toFixed(2)} MB)
                  </p>
                </div>
              ) : (
                <label className="cursor-pointer block py-7">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-agri-cream to-[#ECE7D5] border border-agri-gold/30 text-agri-forest mx-auto mb-3 flex items-center justify-center shadow-xs hover:scale-105 transition-transform">
                    <Wheat className="w-7 h-7 text-agri-forest" />
                  </div>
                  <span className="text-xs font-bold text-agri-dark block">
                    Upload Silage Bunker / Bale Photo
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-1">
                    JPG, PNG, WEBP (Max 10 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleFileChange(e.target.files[0])}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1.5">
                Sample Description
              </label>
              <input
                type="text"
                value={sampleName}
                onChange={(e) => setSampleName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
              />
            </div>

            {/* Sensory inputs: pH & Color */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1.5">
                  {t('silage.phLabel')}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="3.0"
                  max="7.0"
                  value={phValue}
                  onChange={(e) => setPhValue(e.target.value)}
                  placeholder="3.8 - 4.2"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-agri-dark mb-1.5">
                  Color Appearance
                </label>
                <select
                  value={colorDescription}
                  onChange={(e) => setColorDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
                >
                  <option value="Golden-Green">Golden-Green (Optimum)</option>
                  <option value="Olive-Brown">Olive-Brown (Mild Heat)</option>
                  <option value="Dark-Brown">Dark Brown (Caramelized)</option>
                  <option value="Black-Slimy">Black / Slimy (Rotted)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1.5">
                {t('silage.odorLabel')}
              </label>
              <select
                value={odorType}
                onChange={(e) => setOdorType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
              >
                <option value="pleasant_lactic">{t('silage.odorPleasant')}</option>
                <option value="sweet_fruity">{t('silage.odorSweet')}</option>
                <option value="pungent_butyric">{t('silage.odorButyric')}</option>
                <option value="ammoniacal">{t('silage.odorAmmoniacal')}</option>
                <option value="moldy_musty">{t('silage.odorMoldy')}</option>
                <option value="unknown">{t('silage.odorUnknown')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1.5">
                Link to Silage Batch (Optional)
              </label>
              <select
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
              >
                <option value="">-- No batch linkage --</option>
                {batches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.batchNumber} - {b.feedName}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !selectedFile}
              className="btn-agri-primary w-full py-3.5 text-xs font-bold uppercase tracking-wider disabled:opacity-50 shadow-md shadow-agri-primary/25"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-agri-lime" />
                  <span>Evaluating Silage Fermentation Quality...</span>
                </>
              ) : (
                <>
                  <Wheat className="w-4 h-4 text-agri-lime" />
                  <span>Execute Silage Fermentation Diagnostic</span>
                </>
              )}
            </button>
          </form>

          {/* 3D Fermented Silage Specimen */}
          <FeedIngredient3D type="pellet" height="210px" title="3D Fermented Silage Pellet" />
        </div>

        {/* Results Card */}
        <div className="lg:col-span-7">
          {result ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-6 sm:p-7 rounded-3xl border border-white shadow-glass space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Silage Quality Diagnostic
                    </span>
                    <span className="text-[10px] font-bold text-agri-forest bg-agri-cream px-2 py-0.5 rounded-md border border-agri-gold/30">
                      Fermentation Index
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-agri-dark">{result.classification}</h3>
                  <p className="text-xs text-slate-600 mt-1 font-medium">{result.explanation}</p>
                </div>

                <div className="text-left sm:text-right flex-shrink-0">
                  <span
                    className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-xs ${
                      result.silageSensoryData?.fermentationQuality === 'excellent'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : result.silageSensoryData?.fermentationQuality === 'good'
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : result.silageSensoryData?.fermentationQuality === 'fair'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {result.silageSensoryData?.fermentationQuality || result.qualityCategory}
                  </span>
                  <div className="text-[11px] text-slate-500 mt-1.5 font-mono font-bold">
                    pH: {result.silageSensoryData?.phValue || 'N/A'} • Score: {(result.confidenceScore * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              {/* Grad-CAM toggle & view */}
              {result.gradCamImageUrl && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-agri-dark flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-agri-primary" />
                      Silage Grad-CAM Attention Heatmap
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowGradCam(!showGradCam)}
                      className="text-xs font-bold text-agri-forest hover:text-agri-primary bg-agri-cream/80 hover:bg-agri-cream px-3 py-1.5 rounded-xl border border-agri-gold/40 transition-colors shadow-xs"
                    >
                      {showGradCam ? 'Show Original Photo' : 'Show Grad-CAM Heatmap'}
                    </button>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video max-h-72 bg-slate-900 flex items-center justify-center shadow-inner">
                    <img
                      src={showGradCam ? result.gradCamImageUrl : result.originalImageUrl}
                      alt="Silage assessment"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-3 left-3 px-3 py-1 rounded-xl bg-agri-forest/90 text-agri-lime text-[10px] font-mono font-bold backdrop-blur-md border border-agri-lime/20">
                      {showGradCam ? 'Grad-CAM Attention Map (Warm Reds = Fermentation Discoloration / Mold)' : 'Captured Silage Photo'}
                    </div>
                  </div>
                </div>
              )}

              {/* Silage Fermentation Benchmarks Table */}
              <div className="glass-card-cream p-5 rounded-2xl border border-agri-gold/30 text-xs shadow-xs">
                <span className="font-bold text-agri-forest block mb-2.5 text-xs">Scientific Silage Preservation Benchmarks</span>
                <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-700">
                  <div className="p-2.5 bg-white rounded-xl border border-agri-gold/20">
                    <span className="font-bold text-agri-forest block">Target pH:</span>
                    <span>3.8 – 4.2 (Corn) • 4.3 – 4.7 (Alfalfa)</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-agri-gold/20">
                    <span className="font-bold text-agri-forest block">Target Moisture:</span>
                    <span>65% – 70% (Bunker Face)</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-agri-gold/20">
                    <span className="font-bold text-agri-forest block">Lactic Acid Ratio:</span>
                    <span>&gt; 65% of total volatile fatty acids</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-agri-gold/20">
                    <span className="font-bold text-agri-forest block">Butyric Acid:</span>
                    <span>&lt; 0.1% (Near zero, no Clostridia)</span>
                  </div>
                </div>
              </div>

              {result.recommendedActions?.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                    Actionable Silage Management Advice
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {result.recommendedActions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-agri-cream/40 border border-agri-gold/20">
                        <CheckCircle className="w-4 h-4 text-agri-primary flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full min-h-[380px] glass-card rounded-3xl border-2 border-dashed border-slate-300/80 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-agri-cream text-agri-forest flex items-center justify-center mb-4 shadow-xs">
                <Wheat className="w-8 h-8 text-agri-forest/70" />
              </div>
              <h3 className="text-base font-bold text-agri-dark">Awaiting Silage Sample</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1.5 font-medium leading-relaxed">
                Upload a photograph of your silage bunker or bale and enter optional pH and fermentation odor to receive immediate quality scoring and Grad-CAM inspection.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
    </AnimatedFarmBackground>
  );
};
