import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import {
  FileText,
  Download,
  Filter,
  Search,
  Eye,
  CheckCircle,
  AlertTriangle,
  Info,
  Layers,
  Calendar,
  Building2,
  Award,
  Cpu,
  Wheat,
} from 'lucide-react';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const ReportsView = () => {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const location = useLocation();

  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [qualityFilter, setQualityFilter] = useState('');
  const [search, setSearch] = useState('');

  const reportRef = useRef(null);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/v1/assessments');
      if (res.data.success) {
        const list = res.data.assessments || [];
        setAssessments(list);

        // Check if query param ?id= exists
        const queryParams = new URLSearchParams(location.search);
        const targetId = queryParams.get('id');
        if (targetId) {
          const match = list.find((a) => a._id === targetId);
          if (match) setSelectedAssessment(match);
        } else if (list.length > 0) {
          setSelectedAssessment(list[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching assessments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!reportRef.current || !selectedAssessment) return;
    try {
      setDownloading(true);
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width mm
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const filename = `CattleFeed-Diagnostic-Report-${selectedAssessment.sampleName.replace(/\s+/g, '_')}.pdf`;
      pdf.save(filename);
    } catch (err) {
      alert('Error generating PDF report: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  const filteredAssessments = assessments.filter((a) => {
    const matchType = typeFilter ? a.assessmentType === typeFilter : true;
    const matchQuality = qualityFilter ? a.qualityCategory === qualityFilter : true;
    const matchSearch = search
      ? a.sampleName.toLowerCase().includes(search.toLowerCase()) ||
        a.classification.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchType && matchQuality && matchSearch;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <FileText className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('reports.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed font-medium">
            {t('reports.subtitle')} Comprehensive audit archive of AI vision assessments, Grad-CAM attention maps, and downloadable certificates.
          </p>
        </div>

        {selectedAssessment && (
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="btn-agri-primary text-xs py-2.5 px-4 shadow-md shadow-agri-primary/20 flex items-center gap-2 self-start md:self-auto disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-agri-lime" />
            <span>{downloading ? 'Rendering PDF...' : t('reports.downloadPdf')}</span>
          </button>
        )}
      </div>

      {/* Filter / Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-white shadow-glass flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder={t('reports.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-agri-dark focus:outline-none focus:ring-2 focus:ring-agri-primary/20 shadow-xs"
          >
            <option value="">All Types</option>
            <option value="feed">Dry Feed / Fodder</option>
            <option value="silage">Silage</option>
            <option value="adulteration">Adulteration</option>
          </select>

          <select
            value={qualityFilter}
            onChange={(e) => setQualityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-agri-dark focus:outline-none focus:ring-2 focus:ring-agri-primary/20 shadow-xs"
          >
            <option value="">All Quality Statuses</option>
            <option value="good">Good</option>
            <option value="acceptable">Acceptable</option>
            <option value="poor">Poor</option>
            <option value="potentially_spoiled">Potentially Spoiled</option>
            <option value="inconclusive">Inconclusive</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Assessment List on Left, Printable Report on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Historical Assessments List */}
        <div className="lg:col-span-4 glass-card rounded-3xl border border-white shadow-glass p-5 space-y-3 max-h-[780px] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-black text-agri-forest uppercase tracking-wider">
              Diagnostic Audit Log
            </span>
            <span className="text-[10px] font-mono font-bold text-agri-forest bg-agri-cream px-2 py-0.5 rounded-full border border-agri-gold/30">
              {filteredAssessments.length} records
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 font-mono">Loading audit log...</div>
          ) : filteredAssessments.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No assessments found.</div>
          ) : (
            <div className="space-y-2">
              {filteredAssessments.map((a) => (
                <button
                  key={a._id}
                  onClick={() => setSelectedAssessment(a)}
                  className={`w-full text-left p-3.5 rounded-2xl transition-all flex items-start justify-between gap-3 ${
                    selectedAssessment?._id === a._id
                      ? 'bg-gradient-to-r from-agri-cream to-[#ECE7D5] border border-agri-gold/40 text-agri-dark shadow-xs'
                      : 'hover:bg-agri-cream/40 border border-transparent'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-agri-dark truncate block">
                      {a.sampleName}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium block truncate mt-0.5">
                      {new Date(a.createdAt).toLocaleDateString()} • {a.assessmentType.toUpperCase()}
                    </span>
                  </div>

                  <span
                    className={`badge-${
                      a.qualityCategory === 'good'
                        ? 'good'
                        : a.qualityCategory === 'acceptable'
                        ? 'acceptable'
                        : a.qualityCategory === 'poor'
                        ? 'poor'
                        : a.qualityCategory === 'potentially_spoiled'
                        ? 'spoiled'
                        : 'inconclusive'
                    } flex-shrink-0 text-[10px]`}
                  >
                    {a.qualityCategory.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Printable Comprehensive Diagnostic Report Sheet */}
        <div className="lg:col-span-8">
          {selectedAssessment ? (
            <motion.div
              ref={reportRef}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-6 text-slate-900"
            >
              {/* Report Header & Branding */}
              <div className="flex items-start justify-between pb-5 border-b-2 border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-agri-forest to-agri-primary text-agri-lime flex items-center justify-center font-bold text-xl shadow-md">
                    <Wheat className="w-6 h-6 text-agri-lime" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-agri-forest tracking-tight">
                      CATTLE FEED & SILAGE QUALITY DIAGNOSTIC REPORT
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      Automated Computer Vision Assessment & Nutritional Advisory System
                    </p>
                  </div>
                </div>

                <div className="text-right text-xs text-slate-500 font-mono">
                  <span className="font-bold text-agri-dark block">Report #: {selectedAssessment._id?.slice(-8).toUpperCase()}</span>
                  <span>Date: {new Date(selectedAssessment.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Farmer & Batch Context Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-agri-cream/70 border border-agri-gold/30 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Farm Name</span>
                  <span className="font-bold text-agri-dark">{profile?.farmName || 'Sharma Dairy Farm'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Operator</span>
                  <span className="font-bold text-agri-dark">{user?.name || 'Farmer'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Sample Type</span>
                  <span className="font-bold text-agri-forest uppercase">{selectedAssessment.assessmentType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Linked Batch</span>
                  <span className="font-bold text-agri-dark">
                    {selectedAssessment.batchId?.batchNumber || 'Unlinked'}
                  </span>
                </div>
              </div>

              {/* Primary Assessment Results */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-agri-cream to-[#ECE7D5] border border-agri-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold text-agri-forest uppercase tracking-wider block">
                    AI Vision Classification
                  </span>
                  <h3 className="text-xl font-black text-agri-dark mt-0.5">
                    {selectedAssessment.classification}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 font-medium">{selectedAssessment.explanation}</p>
                </div>

                <div className="text-left sm:text-right flex-shrink-0">
                  <span
                    className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-xs ${
                      selectedAssessment.qualityCategory === 'good'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : selectedAssessment.qualityCategory === 'acceptable'
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : selectedAssessment.qualityCategory === 'poor'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    Quality: {selectedAssessment.qualityCategory.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-mono font-bold text-agri-forest block mt-1.5">
                    Confidence: {(selectedAssessment.confidenceScore * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Dual Photographic Evidence: Captured Photo & Grad-CAM Heatmap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 block">Captured Feed Sample</span>
                  <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-900 shadow-inner">
                    <img
                      src={selectedAssessment.originalImageUrl}
                      alt="Sample"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 block">Grad-CAM Model Attention Map</span>
                  <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-900 flex items-center justify-center shadow-inner">
                    {selectedAssessment.gradCamImageUrl ? (
                      <img
                        src={selectedAssessment.gradCamImageUrl}
                        alt="Grad-CAM"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-slate-400">Grad-CAM visualization not generated</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Detected Indicators List */}
              {selectedAssessment.visualIndicators?.length > 0 && (
                <div>
                  <h4 className="text-xs font-black text-agri-forest uppercase tracking-wider mb-2.5">
                    Observed Physical Indicators & Texture Metrics
                  </h4>
                  <div className="space-y-2">
                    {selectedAssessment.visualIndicators.map((ind, i) => (
                      <div key={i} className="p-3.5 rounded-2xl bg-white border border-slate-200 text-xs flex justify-between shadow-xs">
                        <div>
                          <span className="font-bold text-slate-800">{ind.indicator}</span>
                          <p className="text-[11px] text-slate-500 mt-0.5">{ind.description}</p>
                        </div>
                        <span className="text-[10px] font-bold uppercase text-slate-600 px-2 py-0.5 rounded bg-slate-50 border border-slate-200">
                          {ind.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Silage Sensory Data if applicable */}
              {selectedAssessment.silageSensoryData?.phValue && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs">
                  <span className="font-bold text-emerald-900 block mb-1">Silage Fermentation Parameters</span>
                  <div className="grid grid-cols-3 gap-2 text-slate-700 text-[11px]">
                    <div>
                      <span className="text-slate-500 font-medium">pH Level: </span>
                      <strong className="text-agri-forest">{selectedAssessment.silageSensoryData.phValue}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">Odor Profile: </span>
                      <strong className="text-agri-forest">{selectedAssessment.silageSensoryData.odorType?.replace('_', ' ')}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">Fermentation Grade: </span>
                      <strong className="text-agri-forest">{selectedAssessment.silageSensoryData.fermentationQuality}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Mandatory Testing Disclaimer */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <Info className="w-4 h-4 text-amber-600" />
                  <span>Mandatory Regulatory & Scientific Disclaimer</span>
                </div>
                <p className="text-[11px] text-amber-800/90 leading-relaxed font-medium">
                  {selectedAssessment.laboratoryWarning}
                </p>
              </div>

              {/* Report Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Model: {selectedAssessment.modelVersion || 'v1.0.0-mobilenetv3'}</span>
                <span>System: CattleFeed AI • Developed under ICAR / NRC Guidelines</span>
              </div>
            </motion.div>
          ) : (
            <div className="h-full min-h-[400px] glass-card rounded-3xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <FileText className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-agri-dark">Select an Assessment to Preview Report</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1.5 font-medium">
                Choose an inspection record from the list on the left to view the full printable report or download as a PDF.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
