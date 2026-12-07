import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import {
  UploadCloud,
  Eye,
  CheckCircle,
  AlertTriangle,
  Info,
  RefreshCw,
  Sparkles,
  Layers,
  Image as ImageIcon,
  X,
  FileCheck,
  Cpu,
  Scan,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';
import FeedIngredient3D from '../components/3d/FeedIngredient3D';
import ScanningAnimation from '../components/3d/ScanningAnimation';

export const FeedAnalysisView = () => {
  const { t } = useLanguage();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [sampleName, setSampleName] = useState('Dry Fodder Mix');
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
      const res = await axios.get('/api/v1/feed-batches');
      if (res.data.success) {
        setBatches(res.data.batches || []);
      }
    } catch (err) {}
  };

  const handleFileChange = (file) => {
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, JPEG, PNG, or WEBP image file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10 MB limit.');
      return;
    }

    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setIsScanning(true);
    setTimeout(() => setIsScanning(false), 2200);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResult(null);
    setError('');
    setIsScanning(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select an image file to analyze.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setIsScanning(true);

      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('sampleName', sampleName);
      if (batchId) formData.append('batchId', batchId);

      const res = await axios.post('/api/v1/assessments/feed-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setResult(res.data.assessment);
        if (res.data.assessment.gradCamImageUrl) {
          setShowGradCam(true);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error executing AI assessment. Please retry.');
    } finally {
      setLoading(false);
      setIsScanning(false);
    }
  };

  return (
    <AnimatedFarmBackground variant="grains">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <Eye className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('feedAnalysis.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            {t('feedAnalysis.subtitle')} Powered by PyTorch MobileNetV3 with real-time Grad-CAM attention explainability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-agri-cream text-agri-forest border border-agri-gold/40 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <Cpu className="w-3.5 h-3.5 text-agri-primary" /> MobileNetV3 Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Upload Form (Left Column) */}
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={handleSubmit} className="glass-card p-6 rounded-3xl border border-white shadow-glass space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold text-agri-forest uppercase tracking-wider flex items-center gap-2">
                <Scan className="w-4 h-4 text-agri-primary" />
                {t('feedAnalysis.uploadTitle')}
              </h2>
              {previewUrl && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-[11px] text-rose-600 hover:text-rose-700 font-bold"
                >
                  Clear Image
                </button>
              )}
            </div>

            {/* Drag & Drop Zone with Laser Scanner Effect */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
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
                      alt="Feed Preview"
                      className="w-full h-56 object-cover object-center"
                    />
                  </ScanningAnimation>

                  <p className="text-[11px] text-slate-500 mt-2 truncate font-medium flex items-center justify-between">
                    <span>{selectedFile?.name}</span>
                    <span className="font-mono text-agri-forest font-bold">({(selectedFile?.size / (1024 * 1024)).toFixed(2)} MB)</span>
                  </p>
                </div>
              ) : (
                <label className="cursor-pointer block py-8">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-agri-cream to-[#ECE7D5] border border-agri-gold/30 text-agri-forest mx-auto mb-3 flex items-center justify-center shadow-xs hover:scale-105 transition-transform">
                    <UploadCloud className="w-7 h-7 text-agri-forest" />
                  </div>
                  <span className="text-xs font-bold text-agri-dark block">
                    {t('feedAnalysis.dragDrop')}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-1">
                    {t('feedAnalysis.formats')} (Max 10MB)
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

            {/* Inputs */}
            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1.5">
                {t('feedAnalysis.sampleName')}
              </label>
              <input
                type="text"
                value={sampleName}
                onChange={(e) => setSampleName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-agri-dark mb-1.5">
                {t('feedAnalysis.linkBatch')}
              </label>
              <select
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
              >
                <option value="">-- No batch linkage --</option>
                {batches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.batchNumber} - {b.feedName} ({b.remainingQuantityKg} kg)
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
                  <span>Scanning with MobileNetV3...</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 text-agri-lime" />
                  <span>Execute AI Quality Diagnostic</span>
                </>
              )}
            </button>
          </form>

          {/* Persistent Laboratory Notice */}
          <div className="glass-card-cream p-4 rounded-2xl border border-agri-gold/30 text-agri-dark text-xs leading-relaxed space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-agri-forest">
              <Info className="w-4 h-4 text-agri-primary" />
              <span>{t('feedAnalysis.disclaimerTitle')}</span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium">{t('feedAnalysis.disclaimerText')}</p>
          </div>

          {/* 3D Interactive Feed Ingredient Reference */}
          <FeedIngredient3D type="corn" height="210px" title="3D Grains & Maize Physical Specimen" />
        </div>

        {/* Results Card (Right Column) */}
        <div className="lg:col-span-7">
          {result ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-6 sm:p-7 rounded-3xl border border-white shadow-glass space-y-6"
            >
              {/* Header result badge */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      ID: #{result._id?.slice(-8)}
                    </span>
                    <span className="text-[10px] font-bold text-agri-forest bg-agri-cream px-2 py-0.5 rounded-md border border-agri-gold/30">
                      MobileNetV3 Verified
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-agri-dark">{result.classification}</h3>
                  <p className="text-xs text-slate-600 mt-1 font-medium">{result.explanation}</p>
                </div>

                <div className="text-left sm:text-right flex-shrink-0">
                  <span
                    className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-xs ${
                      result.qualityCategory === 'good'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : result.qualityCategory === 'acceptable'
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : result.qualityCategory === 'poor'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : result.qualityCategory === 'potentially_spoiled'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-purple-100 text-purple-800 border border-purple-300'
                    }`}
                  >
                    {result.qualityCategory.replace('_', ' ')}
                  </span>
                  
                  {/* Confidence Bar Meter */}
                  <div className="mt-2 flex items-center sm:justify-end gap-2">
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-agri-primary to-agri-leaf rounded-full transition-all duration-700"
                        style={{ width: `${Math.round(result.confidenceScore * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono font-bold text-agri-forest">
                      {(result.confidenceScore * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Grad-CAM Heatmap Toggle & Visual Display */}
              {result.gradCamImageUrl && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-agri-dark flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-agri-primary" />
                      {t('feedAnalysis.gradCamToggle')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowGradCam(!showGradCam)}
                      className="text-xs font-bold text-agri-forest hover:text-agri-primary bg-agri-cream/80 hover:bg-agri-cream px-3 py-1.5 rounded-xl border border-agri-gold/40 transition-colors shadow-xs"
                    >
                      {showGradCam ? 'Switch to Original Image' : 'Switch to Grad-CAM Heatmap'}
                    </button>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video max-h-72 bg-slate-900 flex items-center justify-center shadow-inner">
                    <img
                      src={showGradCam ? result.gradCamImageUrl : result.originalImageUrl}
                      alt="Assessment visual"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-3 left-3 px-3 py-1 rounded-xl bg-agri-forest/90 text-agri-lime text-[10px] font-mono font-bold backdrop-blur-md border border-agri-lime/20">
                      {showGradCam ? 'Grad-CAM Attention Map (Warm Reds = High Model Activations)' : 'Original Captured Fodder'}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 italic font-medium">
                    {t('feedAnalysis.gradCamExpl')}
                  </p>
                </div>
              )}

              {/* Detected Visual Indicators */}
              <div>
                <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                  {t('feedAnalysis.detectedIndicators')}
                </h4>
                {result.visualIndicators?.length === 0 ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>No abnormal physical visual markers, mold filaments, or foreign matter detected.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {result.visualIndicators.map((ind, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-white border border-slate-200/90 text-xs flex items-start justify-between gap-3 shadow-xs"
                      >
                        <div>
                          <span className="font-bold text-agri-dark block">{ind.indicator}</span>
                          <span className="text-slate-600 text-[11px] font-medium">{ind.description}</span>
                        </div>
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            ind.severity === 'severe'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : ind.severity === 'moderate'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          }`}
                        >
                          {ind.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommended Next Actions */}
              {result.recommendedActions?.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                    {t('feedAnalysis.recommendations')}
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
                <ImageIcon className="w-8 h-8 text-agri-forest/70" />
              </div>
              <h3 className="text-base font-bold text-agri-dark">Awaiting Feed Image Upload</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1.5 font-medium leading-relaxed">
                Upload a photograph of your cattle feed sample on the left to view computer vision predictions, quality classification, and Grad-CAM explainability.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
    </AnimatedFarmBackground>
  );
};
