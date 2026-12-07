import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Boxes,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  Calendar,
  DollarSign,
  MapPin,
  Trash2,
  CheckCircle,
  Warehouse,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import axios from 'axios';

export const FeedInventoryView = () => {
  const { t } = useLanguage();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [formData, setFormData] = useState({
    batchNumber: '',
    feedCategory: 'silage',
    feedName: '',
    supplier: 'Local Harvest',
    quantityPurchasedKg: 1000,
    costPerKg: 5.5,
    storageLocation: 'Main Silage Bunker',
    expiryDate: '',
    notes: '',
  });

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/v1/feed-batches');
      if (res.data.success) {
        setBatches(res.data.batches || []);
      }
    } catch (err) {
      console.error('Error loading batches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      batchNumber: `BATCH-${Date.now().toString().slice(-6)}`,
      feedCategory: 'silage',
      feedName: 'Corn Silage Lot A',
      supplier: 'Local Harvest',
      quantityPurchasedKg: 2000,
      costPerKg: 5.5,
      storageLocation: 'Silo Bunker 1',
      expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: '',
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feed batch?')) return;
    try {
      await axios.delete(`/api/v1/feed-batches/${id}`);
      fetchBatches();
    } catch (err) {
      alert('Error deleting batch');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/v1/feed-batches', formData);
      setShowAddModal(false);
      fetchBatches();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating feed batch');
    }
  };

  const filteredBatches = batches.filter((b) => {
    const matchCat = categoryFilter ? b.feedCategory === categoryFilter : true;
    const matchSearch = search
      ? b.feedName.toLowerCase().includes(search.toLowerCase()) ||
        b.batchNumber.toLowerCase().includes(search.toLowerCase()) ||
        b.supplier.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchCat && matchSearch;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <Boxes className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('inventory.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed font-medium">
            {t('inventory.subtitle')} Real-time silage bunker logs, concentrate stock reserves, batch expiration dates, and unit feeding costs.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-agri-primary text-xs py-2.5 px-4 shadow-md shadow-agri-primary/20 flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4 text-agri-lime" />
          <span>{t('inventory.addBatch')}</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-card p-4 rounded-2xl border border-white shadow-glass flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search batch # or feed name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-agri-dark focus:outline-none focus:ring-2 focus:ring-agri-primary/20 shadow-xs"
          >
            <option value="">All Categories ({batches.length})</option>
            <option value="silage">Silage</option>
            <option value="green_fodder">Green Fodder</option>
            <option value="dry_fodder">Dry Fodder</option>
            <option value="concentrate">Concentrate Mix</option>
            <option value="raw_ingredient">Raw Grain / Cake</option>
          </select>
        </div>
      </div>

      {/* Batches Table Card */}
      <div className="glass-card rounded-3xl border border-white shadow-glass p-6 overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-slate-400 font-mono">Loading inventory batches...</div>
        ) : filteredBatches.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            <Boxes className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <span className="font-bold text-slate-700 block text-sm">No feed batches found</span>
            <span className="text-slate-500 mt-1 block">Click "Receive New Feed Batch" to log inventory.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-agri-cream/60 text-agri-forest font-bold border-b border-agri-gold/30 rounded-t-xl">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Batch Number</th>
                  <th className="py-3 px-4">Feed Name</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Remaining Stock</th>
                  <th className="py-3 px-3">Unit Rate</th>
                  <th className="py-3 px-3">Expiry Date</th>
                  <th className="py-3 px-3">Quality Status</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {filteredBatches.map((b) => {
                  const percent = b.quantityPurchasedKg > 0 ? Math.round((b.remainingQuantityKg / b.quantityPurchasedKg) * 100) : 0;
                  return (
                    <tr key={b._id} className="hover:bg-agri-cream/30 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-agri-dark">{b.batchNumber}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-agri-dark block">{b.feedName}</span>
                        <span className="text-[10px] text-slate-500 font-medium">{b.supplier} • {b.storageLocation}</span>
                      </td>
                      <td className="py-3 px-3 text-[10px] font-bold uppercase text-slate-400">
                        {b.feedCategory.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-agri-dark">{b.remainingQuantityKg} kg</span>
                          <span className="text-[10px] text-slate-400">({percent}%)</span>
                        </div>
                        <div className="w-28 bg-slate-100 h-2 rounded-full overflow-hidden mt-1 p-0.5">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              percent > 40 ? 'bg-gradient-to-r from-agri-primary to-agri-leaf' : percent > 15 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 font-bold text-agri-forest">₹{b.costPerKg}/kg</td>
                      <td className="py-3 px-3 text-[11px] text-slate-500 font-mono">
                        {b.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`badge-${
                            b.qualityStatus === 'good'
                              ? 'good'
                              : b.qualityStatus === 'acceptable'
                              ? 'acceptable'
                              : b.qualityStatus === 'poor'
                              ? 'poor'
                              : b.qualityStatus === 'spoiled'
                              ? 'spoiled'
                              : 'inconclusive'
                          }`}
                        >
                          {b.qualityStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDelete(b._id)}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Batch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-agri-dark/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-3xl shadow-2xl border border-white max-w-lg w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-black text-agri-dark mb-1">Receive New Feed Batch</h3>
            <p className="text-xs text-slate-600 mb-5 font-medium">Enter batch purchase and storage tracking metrics.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Batch Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.batchNumber}
                    onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Feed Category *</label>
                  <select
                    value={formData.feedCategory}
                    onChange={(e) => setFormData({ ...formData, feedCategory: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  >
                    <option value="silage">Silage</option>
                    <option value="green_fodder">Green Fodder</option>
                    <option value="dry_fodder">Dry Fodder</option>
                    <option value="concentrate">Concentrate Mix</option>
                    <option value="raw_ingredient">Raw Grain / Cake</option>
                    <option value="mineral_supplement">Mineral Supplement</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-agri-dark mb-1">Feed / Ingredient Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.feedName}
                    onChange={(e) => setFormData({ ...formData, feedName: e.target.value })}
                    placeholder="e.g. Corn Silage 2026 Season"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Supplier / Origin</label>
                  <input
                    type="text"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Quantity (kg) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.quantityPurchasedKg}
                    onChange={(e) => setFormData({ ...formData, quantityPurchasedKg: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Cost / kg (INR)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={formData.costPerKg}
                    onChange={(e) => setFormData({ ...formData, costPerKg: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Storage Location</label>
                  <input
                    type="text"
                    value={formData.storageLocation}
                    onChange={(e) => setFormData({ ...formData, storageLocation: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-agri-dark mb-1">Expiration Date</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-agri-cream text-agri-forest text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-agri-primary text-xs py-2.5 px-5 shadow-sm"
                >
                  Add Batch
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
