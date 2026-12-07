import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import {
  ShieldAlert,
  UploadCloud,
  AlertTriangle,
  Info,
  CheckCircle,
  RefreshCw,
  Search,
  X,
  Scan,
  Droplets,
  ShieldCheck,
  Cpu,
} from 'lucide-react';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';
import ScanningAnimation from '../components/3d/ScanningAnimation';

export const AdulterationDetectionView = () => {
  const { t } = useLanguage();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [sampleName, setSampleName] = useState('Concentrate Feed Sample');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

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
      setError('Please select an image file to screen.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setIsScanning(true);

      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('sampleName', sampleName);

      const res = await axios.post('/api/v1/assessments/adulteration', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setResult(res.data.assessment);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error executing adulteration screening.');
    } finally {
      setLoading(false);
      setIsScanning(false);
    }
  };

  return (
    <AnimatedFarmBackground variant="biochemical">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <ShieldAlert className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('adulteration.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            {t('adulteration.subtitle')} Computer vision contour screening for physical macro-adulterants like sand, stones, and plastic fibers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-agri-cream text-agri-forest border border-agri-gold/40 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <Cpu className="w-3.5 h-3.5 text-agri-primary" /> Particle Contour Vision
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Upload Form */}
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={handleSubmit} className="glass-card p-6 rounded-3xl border border-white shadow-glass space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold text-agri-forest uppercase tracking-wider flex items-center gap-2">
                <Scan className="w-4 h-4 text-agri-primary" />
                Feed Sample Scanning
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

            <div
              className={`relative border-2 border-dashed rounded-2xl p-4 text-center transition-all overflow-hidden ${
                previewUrl ? 'border-agri-leaf bg-agri-cream/20' : 'border-slate-300 hover:border-agri-primary bg-agri-surface'
              }`}
            >
              {previewUrl ? (
                <div className="relative group">
                  <ScanningAnimation active={loading || isScanning} className="rounded-xl overflow-hidden shadow-inner bg-slate-900">
                    <img
                      src={previewUrl}
                      alt="Sample Preview"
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
                    <ShieldAlert className="w-7 h-7 text-agri-forest" />
                  </div>
                  <span className="text-xs font-bold text-agri-dark block">
                    Upload Close-up Image of Spread Feed
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-1">
                    Spread feed on a clean, contrasting surface (Max 10 MB)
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
                Sample Identification
              </label>
              <input
                type="text"
                value={sampleName}
                onChange={(e) => setSampleName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary transition-all shadow-xs"
              />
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
                  <span>Analyzing Surface for Foreign Particles...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 text-agri-lime" />
                  <span>Execute Foreign Particle Scan</span>
                </>
              )}
            </button>
          </form>

          {/* Simple Farm Test Guide Card */}
          <div className="glass-card-cream p-5 rounded-2xl border border-agri-gold/30 text-agri-dark text-xs space-y-2 shadow-xs">
            <span className="font-extrabold flex items-center gap-1.5 text-agri-forest text-xs">
              <Droplets className="w-4 h-4 text-agri-primary" /> Quick On-Farm Water Suspension Protocol
            </span>
            <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
              Mix 100g of commercial feed in a glass jar of clean water. Pure grains and cereal brans remain suspended or float. Heavy sand clumps, marble powder, and limestone gravel sink to the bottom within 30 seconds.
            </p>
          </div>
        </div>

        {/* Results Column */}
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
                      Particle Anomaly Report
                    </span>
                    <span className="text-[10px] font-bold text-agri-forest bg-agri-cream px-2 py-0.5 rounded-md border border-agri-gold/30">
                      Contour Vision Active
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-agri-dark">{result.classification}</h3>
                  <p className="text-xs text-slate-600 mt-1 font-medium">{result.explanation}</p>
                </div>

                <div className="text-left sm:text-right flex-shrink-0">
                  <span
                    className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-xs ${
                      result.foreignMaterialsDetected?.length === 0
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : result.foreignMaterialsDetected?.length < 5
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {result.foreignMaterialsDetected?.length === 0 ? 'Clean Sample' : `${result.foreignMaterialsDetected.length} Anomaly Candidates`}
                  </span>
                </div>
              </div>

              {/* Detected Particles Table */}
              <div>
                <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                  Detected Foreign Particle Candidates
                </h4>
                {result.foreignMaterialsDetected?.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                    <span>No visible macro foreign particles (stones, sand aggregate, plastic twine) detected on sample surface.</span>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {result.foreignMaterialsDetected.map((p, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-white border border-slate-200 text-xs flex items-center justify-between shadow-xs"
                      >
                        <div>
                          <span className="font-bold text-agri-dark block">{p.particleType}</span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            BoundingBox: [X:{p.boundingBox?.x}, Y:{p.boundingBox?.y}, W:{p.boundingBox?.width}, H:{p.boundingBox?.height}]
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            p.riskLevel === 'high'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {p.riskLevel} Risk ({(p.confidence * 100).toFixed(0)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Strict Chemical Testing Notice */}
              <div className="glass-card-cream p-4 rounded-2xl border border-agri-gold/30 text-agri-dark text-xs leading-relaxed space-y-1.5 shadow-xs">
                <div className="flex items-center gap-1.5 font-bold text-agri-forest">
                  <Info className="w-4 h-4 text-agri-primary" />
                  <span>Mandatory Agronomic Boundary</span>
                </div>
                <p className="text-[11px] text-slate-600 font-medium">{t('adulteration.disclaimer')}</p>
              </div>

              {result.recommendedActions?.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                    Suggested Action Plan
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {result.recommendedActions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-agri-cream/40 border border-agri-gold/20">
                        <CheckCircle className="w-4 h-4 text-agri-primary flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full min-h-[380px] glass-card rounded-3xl border-2 border-dashed border-slate-300/80 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-agri-cream text-agri-forest flex items-center justify-center mb-4 shadow-xs">
                <ShieldAlert className="w-8 h-8 text-agri-forest/70" />
              </div>
              <h3 className="text-base font-bold text-agri-dark">Awaiting Sample for Particle Screening</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1.5 font-medium leading-relaxed">
                Upload a clear close-up photograph of feed particles spread on a contrasting surface to detect sand, stones, and foreign fibers.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
    </AnimatedFarmBackground>
  );
};
