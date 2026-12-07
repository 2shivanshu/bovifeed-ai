import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import {
  Boxes,
  Users,
  Eye,
  Wheat,
  ShieldAlert,
  Scale,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Clock,
  Warehouse,
  ShieldCheck,
  Zap,
  Activity,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';

export const DashboardView = () => {
  const { t } = useLanguage();
  const { user, profile } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setRefreshing(true);
      const res = await axios.get('/api/v1/analytics/dashboard-summary');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error loading dashboard summary:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const registeredCows = Number(profile?.herdSize?.cows) || 0;
  const registeredBuffaloes = Number(profile?.herdSize?.buffaloes) || 0;
  const registeredTotal = profile?.herdSize?.total !== undefined
    ? Number(profile.herdSize.total) || 0
    : registeredCows + registeredBuffaloes;

  const cowsCount = Math.max(Number(data?.stats?.cowsCount) || 0, registeredCows);
  const buffaloesCount = Math.max(Number(data?.stats?.buffaloesCount) || 0, registeredBuffaloes);
  const totalAnimals = Math.max(
    Number(data?.stats?.totalAnimals) || 0,
    registeredTotal,
    cowsCount + buffaloesCount
  );

  const stats = {
    totalBatches: data?.stats?.totalBatches ?? 0,
    totalStockKg: data?.stats?.totalStockKg ?? 0,
    totalAnimals,
    cowsCount,
    buffaloesCount,
    totalAssessments: data?.stats?.totalAssessments ?? 0,
    goodPercent: data?.stats?.goodPercent ?? 0,
    spoiledPercent: data?.stats?.spoiledPercent ?? 0,
    expiringCount: data?.stats?.expiringCount ?? 0,
    unreadNotificationsCount: data?.stats?.unreadNotificationsCount ?? 0,
  };

  const charts = data?.charts || {
    qualityDistribution: [],
    inventoryDistribution: [],
    monthlyTrends: [],
  };

  const recentAssessments = data?.recentAssessments || [];
  const latestStorage = data?.latestStorageAssessment || null;

  return (
    <AnimatedFarmBackground variant="dashboard">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner / Welcome 3D Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 rounded-3xl border border-white/80 shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-agri-lime/10 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-agri-dark tracking-tight">
              {profile?.farmName || t('dashboard.title')}
            </h1>
            <span className="bg-gradient-to-r from-agri-forest to-agri-primary text-agri-lime text-xs font-bold px-3 py-1 rounded-full border border-agri-lime/30 shadow-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-agri-lime animate-ping" />
              Verified Dairy Node
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 font-medium">
            Welcome back, <span className="font-bold text-agri-forest">{user?.name}</span>. Real-time herd nutrition and AI silage monitoring active.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 flex-shrink-0">
          <button
            onClick={fetchDashboard}
            disabled={refreshing}
            className="px-4 py-2.5 rounded-xl bg-agri-cream hover:bg-agri-cream/80 text-agri-forest text-xs font-bold flex items-center gap-1.5 border border-agri-gold/40 transition-all disabled:opacity-50 shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Sync Telemetry</span>
          </button>

          <Link
            to="/feed-analysis"
            className="btn-agri-primary text-xs py-2.5 px-4 shadow-md shadow-agri-primary/20 flex items-center gap-2"
          >
            <Eye className="w-4 h-4 text-agri-lime" />
            <span>New Quality Scan</span>
          </Link>
        </div>
      </motion.div>

      {/* KPI Stats Cards with Framer Motion Entrance */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Total Feed Batches */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('dashboard.totalBatches')}</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-agri-dark tracking-tight">{stats.totalBatches}</div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            <span className="font-bold text-agri-forest">{stats.totalStockKg.toLocaleString()} kg</span> current inventory
          </p>
        </motion.div>

        {/* Total Animals */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('dashboard.herdSize')}</span>
            <div className="w-9 h-9 rounded-xl bg-agri-primary/10 text-agri-primary flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-agri-dark tracking-tight">{stats.totalAnimals}</div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            <span className="font-bold text-agri-forest">{stats.cowsCount} cows</span> • <span className="font-bold text-agri-forest">{stats.buffaloesCount} buffaloes</span>
          </p>
        </motion.div>

        {/* Quality Assessment Ratio */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('dashboard.goodFeedRatio')}</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-600 tracking-tight">{stats.goodPercent}%</div>
          <p className="text-xs text-emerald-700 font-semibold mt-1">
            {stats.totalAssessments} total AI screenings logged
          </p>
        </motion.div>

        {/* Spoilage / Risk Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5 rounded-2xl border border-white card-3d-hover relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('dashboard.spoilageAlerts')}</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-rose-600 tracking-tight">{stats.spoiledPercent}%</div>
          <p className="text-xs text-rose-600 font-semibold mt-1">
            {stats.expiringCount} batch expiring within 7 days
          </p>
        </motion.div>
      </div>

      {/* Quick Action 3D Interactive Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/feed-analysis"
          className="glass-card p-4 rounded-2xl border border-white hover:border-agri-leaf transition-all card-3d-hover flex flex-col justify-between group"
        >
          <div className="w-10 h-10 rounded-xl bg-agri-cream text-agri-forest flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-agri-forest group-hover:text-agri-lime transition-all shadow-xs">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-agri-dark block group-hover:text-agri-primary transition-colors">Dry Fodder Scan</span>
            <span className="text-[11px] text-slate-500">Grad-CAM mold detection</span>
          </div>
        </Link>

        <Link
          to="/silage-analysis"
          className="glass-card p-4 rounded-2xl border border-white hover:border-agri-leaf transition-all card-3d-hover flex flex-col justify-between group"
        >
          <div className="w-10 h-10 rounded-xl bg-agri-cream text-agri-forest flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-agri-forest group-hover:text-agri-lime transition-all shadow-xs">
            <Wheat className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-agri-dark block group-hover:text-agri-primary transition-colors">Silage Quality</span>
            <span className="text-[11px] text-slate-500">Fermentation & moisture index</span>
          </div>
        </Link>

        <Link
          to="/adulteration-detection"
          className="glass-card p-4 rounded-2xl border border-white hover:border-agri-leaf transition-all card-3d-hover flex flex-col justify-between group"
        >
          <div className="w-10 h-10 rounded-xl bg-agri-cream text-agri-forest flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-agri-forest group-hover:text-agri-lime transition-all shadow-xs">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-agri-dark block group-hover:text-agri-primary transition-colors">Adulteration Check</span>
            <span className="text-[11px] text-slate-500">Sand, stone & plastic check</span>
          </div>
        </Link>

        <Link
          to="/ration-planner"
          className="glass-card p-4 rounded-2xl border border-white hover:border-agri-leaf transition-all card-3d-hover flex flex-col justify-between group"
        >
          <div className="w-10 h-10 rounded-xl bg-agri-cream text-agri-forest flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-agri-forest group-hover:text-agri-lime transition-all shadow-xs">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-agri-dark block group-hover:text-agri-primary transition-colors">Ration Planner</span>
            <span className="text-[11px] text-slate-500">SciPy least-cost optimizer</span>
          </div>
        </Link>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Quality Distribution Pie */}
        <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-agri-dark">{t('dashboard.qualityDistribution')}</h3>
              <p className="text-[11px] text-slate-500">Visual quality classifications across all screenings</p>
            </div>
            <span className="text-[10px] font-bold text-agri-forest bg-agri-cream px-2 py-0.5 rounded-full border border-agri-gold/30">
              Vision Metrics
            </span>
          </div>

          <div className="h-64 w-full">
            {charts.qualityDistribution.length > 0 && stats.totalAssessments > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.qualityDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={84}
                    paddingAngle={4}
                  >
                    {charts.qualityDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      boxShadow: '0 8px 24px rgba(18, 61, 42, 0.12)',
                      border: '1px solid #E5E7EB',
                      fontWeight: 600,
                    }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No quality assessment data available yet.
              </div>
            )}
          </div>
        </div>

        {/* Monthly Assessment History Area Chart */}
        <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-agri-dark">{t('dashboard.assessmentTrends')}</h3>
              <p className="text-[11px] text-slate-500">Inspection volume over past 6 months</p>
            </div>
            <span className="text-[10px] font-bold text-agri-forest bg-agri-cream px-2 py-0.5 rounded-full border border-agri-gold/30">
              6-Month Trend
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyTrends}>
                <defs>
                  <linearGradient id="colorAssessments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E6B45" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#1E6B45" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(18, 61, 42, 0.12)',
                    border: '1px solid #E5E7EB',
                    fontWeight: 600,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="assessments"
                  stroke="#1E6B45"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorAssessments)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feed Inventory by Category Bar Chart */}
        <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-agri-dark">{t('dashboard.inventoryByCategory')}</h3>
              <p className="text-[11px] text-slate-500">Remaining feed stock currently on farm</p>
            </div>
            <span className="text-[10px] font-bold text-agri-forest bg-agri-cream px-2 py-0.5 rounded-full border border-agri-gold/30">
              KG Breakdown
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.inventoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(18, 61, 42, 0.12)',
                    border: '1px solid #E5E7EB',
                    fontWeight: 600,
                  }}
                />
                <Bar dataKey="stockKg" fill="#78B85A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Storage Risk Status Card */}
        <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-agri-dark">Storage Integrity Risk Engine</h3>
                <p className="text-[11px] text-slate-500">Multi-factor environmental & aeration scoring</p>
              </div>
              <Link to="/storage-risk" className="text-xs font-bold text-agri-primary hover:text-agri-forest flex items-center gap-1">
                <span>Evaluate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {latestStorage ? (
              <div className="space-y-3 mt-3">
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-agri-cream/60 border border-agri-gold/25">
                  <div>
                    <span className="text-xs font-bold text-agri-forest block capitalize">
                      {latestStorage.storageType.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[11px] text-slate-600 font-medium">
                      Duration: {latestStorage.storageDurationDays} days • {latestStorage.approxTemperatureC || 25}°C
                    </span>
                  </div>
                  <span
                    className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                      latestStorage.riskCategory === 'low'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : latestStorage.riskCategory === 'moderate'
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : latestStorage.riskCategory === 'high'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {latestStorage.riskCategory} Risk ({latestStorage.riskScore}/100)
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-agri-dark">Inspection Frequency Protocol:</p>
                  <p className="text-[11px] text-slate-500">{latestStorage.suggestedInspectionFrequency}</p>
                </div>

                {latestStorage.warnings?.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50 text-amber-900 text-xs border border-amber-200/80">
                    <span className="font-bold">Agronomic Alert: </span>
                    {latestStorage.warnings[0]}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                <Warehouse className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                No storage assessment recorded yet. Run your first software storage check.
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-agri-primary" /> Algorithmic evaluation</span>
            <span>Zero physical sensors</span>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="glass-card rounded-3xl border border-white shadow-glass p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-agri-dark">{t('dashboard.recentAssessments')}</h3>
            <p className="text-xs text-slate-500">Last 5 image screenings and visual diagnostic logs</p>
          </div>
          <Link to="/reports" className="text-xs font-bold text-agri-primary hover:text-agri-forest flex items-center gap-1">
            <span>View All Records</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentAssessments.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            {t('dashboard.noData')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-agri-cream/70 text-agri-forest font-bold border-b border-agri-gold/30 rounded-t-xl">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Date</th>
                  <th className="py-3 px-4">Sample Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Quality Index</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {recentAssessments.map((a) => (
                  <tr key={a._id} className="hover:bg-agri-cream/30 transition-colors">
                    <td className="py-3 px-4 text-slate-500 text-[11px] font-mono">
                      {new Date(a.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 font-bold text-agri-dark truncate max-w-[160px]">
                      {a.sampleName}
                    </td>
                    <td className="py-3 px-4 uppercase text-[10px] font-black text-slate-500">
                      {a.assessmentType}
                    </td>
                    <td className="py-3 px-4 truncate max-w-[200px] font-semibold">{a.classification}</td>
                    <td className="py-3 px-4 font-mono font-bold text-agri-forest">{Math.round(a.confidenceScore * 100)}%</td>
                    <td className="py-3 px-4">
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
                        }`}
                      >
                        {a.qualityCategory.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/reports?id=${a._id}`}
                        className="text-xs font-bold text-agri-primary hover:text-agri-forest transition-colors"
                      >
                        View Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
    </AnimatedFarmBackground>
  );
};
