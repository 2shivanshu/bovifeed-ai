import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  Milk,
  Scale,
  Calendar,
  AlertCircle,
  Search,
  CheckCircle,
  Award,
  Heart,
} from 'lucide-react';
import axios from 'axios';
import AnimatedFarmBackground from '../components/3d/AnimatedFarmBackground';
import Animal3DModel from '../components/3d/Animal3DModel';

export const AnimalManagementView = () => {
  const { t } = useLanguage();
  const { profile } = useAuth();

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [search, setSearch] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');

  const [formData, setFormData] = useState({
    tagId: '',
    name: '',
    species: 'cow',
    breed: 'Crossbred HF',
    ageMonths: 36,
    bodyWeightKg: 450,
    category: 'dairy_lactating',
    lactationStage: 'mid',
    dailyMilkYieldKg: 14,
    milkFatPercentage: 4.0,
    isPregnant: false,
    pregnancyMonth: 0,
    dailyFeedingFrequency: 2,
    healthNotes: '',
  });

  useEffect(() => {
    fetchAnimals();
  }, []);

  const fetchAnimals = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/v1/animals');
      if (res.data.success) {
        setAnimals(res.data.animals || []);
      }
    } catch (err) {
      console.error('Error fetching animals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingAnimal(null);
    setFormData({
      tagId: `TAG-${Math.floor(1000 + Math.random() * 9000)}`,
      name: 'Gauri',
      species: 'cow',
      breed: 'Crossbred HF',
      ageMonths: 36,
      bodyWeightKg: 450,
      category: 'dairy_lactating',
      lactationStage: 'mid',
      dailyMilkYieldKg: 14,
      milkFatPercentage: 4.0,
      isPregnant: false,
      pregnancyMonth: 0,
      dailyFeedingFrequency: 2,
      healthNotes: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (animal) => {
    setEditingAnimal(animal);
    setFormData({
      tagId: animal.tagId,
      name: animal.name,
      species: animal.species,
      breed: animal.breed,
      ageMonths: animal.ageMonths,
      bodyWeightKg: animal.bodyWeightKg,
      category: animal.category,
      lactationStage: animal.lactationStage,
      dailyMilkYieldKg: animal.dailyMilkYieldKg,
      milkFatPercentage: animal.milkFatPercentage,
      isPregnant: animal.isPregnant,
      pregnancyMonth: animal.pregnancyMonth,
      dailyFeedingFrequency: animal.dailyFeedingFrequency || 2,
      healthNotes: animal.healthNotes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this animal profile?')) return;
    try {
      await axios.delete(`/api/v1/animals/${id}`);
      fetchAnimals();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting animal');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAnimal) {
        await axios.put(`/api/v1/animals/${editingAnimal._id}`, formData);
      } else {
        await axios.post('/api/v1/animals', formData);
      }
      setShowModal(false);
      fetchAnimals();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving animal profile');
    }
  };

  const filteredAnimals = animals.filter((a) => {
    const matchSpecies = speciesFilter ? a.species === speciesFilter : true;
    const matchSearch = search
      ? a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.tagId.toLowerCase().includes(search.toLowerCase()) ||
        a.breed.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchSpecies && matchSearch;
  });

  return (
    <AnimatedFarmBackground variant="pasture" showGrass={true}>
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="glass-card p-6 rounded-3xl border border-white shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-agri-cream text-agri-forest">
              <Users className="w-5 h-5 text-agri-forest" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-agri-dark tracking-tight">
              {t('animals.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed font-medium">
            {t('animals.subtitle')} Automated ICAR (2013) daily nutrition demand equations per animal based on weight, milk yield, fat %, and gestation.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-agri-primary text-xs py-2.5 px-4 shadow-md shadow-agri-primary/20 flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4 text-agri-lime" />
          <span>{t('animals.addAnimal')}</span>
        </button>
      </div>

      {/* 3D Articulated Cattle Rig & Breed Anatomy Inspector */}
      <Animal3DModel height="320px" interactive={true} showControls={true} />

      {/* Registered Herd Summary (from Farmer Profile + Tagged Roster) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="glass-card p-4 rounded-2xl border border-white shadow-glass">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Registered Herd</span>
          <div className="text-2xl font-black text-agri-dark mt-1">
            {Math.max(
              animals.length,
              profile?.herdSize?.total ?? ((profile?.herdSize?.cows || 0) + (profile?.herdSize?.buffaloes || 0))
            )}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Total farm animals</span>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-white shadow-glass">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Dairy Cows</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {Math.max(
              animals.filter((a) => a.species === 'cow').length,
              profile?.herdSize?.cows || 0
            )}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Registered in herd</span>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-white shadow-glass">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Buffaloes</span>
          <div className="text-2xl font-black text-amber-700 mt-1">
            {Math.max(
              animals.filter((a) => a.species === 'buffalo').length,
              profile?.herdSize?.buffaloes || 0
            )}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Registered in herd</span>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-white shadow-glass">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tagged Profiles</span>
          <div className="text-2xl font-black text-agri-primary mt-1">{animals.length}</div>
          <span className="text-[11px] text-slate-500 font-medium">Individual ICAR profiles</span>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-white shadow-glass flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by tag, name or breed..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary shadow-xs"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-agri-dark focus:outline-none focus:ring-2 focus:ring-agri-primary/20 shadow-xs"
          >
            <option value="">All Herd Species ({animals.length})</option>
            <option value="cow">Dairy Cows</option>
            <option value="buffalo">Murrah / Buffaloes</option>
          </select>
        </div>
      </div>

      {/* Animal Cards Grid */}
      {loading ? (
        <div className="p-16 text-center text-xs text-slate-400 font-mono">Loading herd nutritional profiles...</div>
      ) : filteredAnimals.length === 0 ? (
        <div className="glass-card p-12 rounded-3xl border border-white text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-agri-dark">No Animals in Herd Roster</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-medium">
            Click "Add New Animal" above to register your first dairy cow or buffalo and view automatic nutritional requirements.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnimals.map((animal) => {
            const reqs = animal.nutritionalRequirements || {};
            const isCow = animal.species === 'cow';

            return (
              <motion.div
                key={animal._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-3xl border border-white shadow-glass p-6 card-3d-hover flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header with Animal Avatar */}
                  <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${
                        isCow 
                          ? 'bg-gradient-to-br from-emerald-600 to-agri-forest text-agri-lime' 
                          : 'bg-gradient-to-br from-slate-800 to-agri-dark text-amber-200'
                      }`}>
                        {isCow ? '🐄' : '🐃'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-agri-forest font-bold uppercase tracking-wider bg-agri-cream px-2 py-0.5 rounded-md border border-agri-gold/30">
                            {animal.tagId}
                          </span>
                        </div>
                        <h3 className="text-base font-black text-agri-dark mt-1">{animal.name}</h3>
                        <p className="text-xs text-slate-500 font-medium">
                          {animal.breed} • {isCow ? 'Dairy Cow' : 'Buffalo'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(animal)}
                        className="p-2 text-slate-400 hover:text-agri-primary rounded-xl hover:bg-agri-cream transition-colors"
                        title="Edit profile"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(animal._id)}
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Animal Physical Metrics */}
                  <div className="grid grid-cols-3 gap-2.5 py-4 text-center border-b border-slate-100">
                    <div className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Body Weight</span>
                      <span className="text-xs font-black text-agri-dark">{animal.bodyWeightKg} kg</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Daily Yield</span>
                      <span className="text-xs font-black text-agri-forest">{animal.dailyMilkYieldKg} L</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Milk Fat</span>
                      <span className="text-xs font-black text-agri-dark">{animal.milkFatPercentage}%</span>
                    </div>
                  </div>

                  {/* Status badges */}
                  <div className="flex flex-wrap gap-2 py-3 text-[10px] font-bold">
                    <span className="bg-blue-100 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-full capitalize">
                      Stage: {animal.lactationStage} lactation
                    </span>
                    {animal.isPregnant && (
                      <span className="bg-purple-100 text-purple-800 border border-purple-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Heart className="w-3 h-3 text-purple-600" /> Pregnant (Month {animal.pregnancyMonth})
                      </span>
                    )}
                  </div>

                  {/* Calculated ICAR Requirements Snapshot */}
                  <div className="p-4 bg-gradient-to-br from-agri-cream to-[#ECE7D5] rounded-2xl border border-agri-gold/40 space-y-2 mt-1 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-black text-agri-forest">
                      <span className="flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-agri-gold" />
                        ICAR (2013) Daily Targets
                      </span>
                      <span className="text-[9px] text-agri-forest/70 font-mono font-normal">Standard</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-agri-dark pt-1">
                      <div className="p-2 bg-white/80 rounded-xl">
                        <span className="text-[10px] text-slate-500 font-bold block">Dry Matter (DMI)</span>
                        <span className="font-black text-agri-forest">{reqs.dmiKg || '12.5'} kg/day</span>
                      </div>
                      <div className="p-2 bg-white/80 rounded-xl">
                        <span className="text-[10px] text-slate-500 font-bold block">Crude Protein (CP)</span>
                        <span className="font-black text-agri-forest">{reqs.cpGrams || '1350'} g/day</span>
                      </div>
                      <div className="p-2 bg-white/80 rounded-xl">
                        <span className="text-[10px] text-slate-500 font-bold block">Energy (TDN)</span>
                        <span className="font-black text-agri-forest">{reqs.tdnKg || '6.8'} kg/day</span>
                      </div>
                      <div className="p-2 bg-white/80 rounded-xl">
                        <span className="text-[10px] text-slate-500 font-bold block">Min Roughage DM</span>
                        <span className="font-black text-agri-forest">{reqs.minRoughageDmKg || '7.5'} kg</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Animal Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-agri-dark/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-3xl shadow-2xl border border-white max-w-lg w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-black text-agri-dark mb-1">
              {editingAnimal ? 'Edit Animal Profile' : 'Add New Animal'}
            </h3>
            <p className="text-xs text-slate-600 mb-5 font-medium">
              Enter cattle physiological parameters to compute daily ICAR nutritional requirements.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Tag ID *</label>
                  <input
                    type="text"
                    required
                    value={formData.tagId}
                    onChange={(e) => setFormData({ ...formData, tagId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Animal Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Species *</label>
                  <select
                    value={formData.species}
                    onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary"
                  >
                    <option value="cow">Dairy Cow</option>
                    <option value="buffalo">Buffalo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Breed</label>
                  <input
                    type="text"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium focus:ring-2 focus:ring-agri-primary/20 focus:border-agri-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Age (Months) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.ageMonths}
                    onChange={(e) => setFormData({ ...formData, ageMonths: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Body Weight (kg) *</label>
                  <input
                    type="number"
                    min="30"
                    max="1200"
                    required
                    value={formData.bodyWeightKg}
                    onChange={(e) => setFormData({ ...formData, bodyWeightKg: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Daily Milk (L/day)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={formData.dailyMilkYieldKg}
                    onChange={(e) => setFormData({ ...formData, dailyMilkYieldKg: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Milk Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    min="2"
                    max="12"
                    value={formData.milkFatPercentage}
                    onChange={(e) => setFormData({ ...formData, milkFatPercentage: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Lactation Stage</label>
                  <select
                    value={formData.lactationStage}
                    onChange={(e) => setFormData({ ...formData, lactationStage: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  >
                    <option value="early">Early (0-100d)</option>
                    <option value="mid">Mid (101-200d)</option>
                    <option value="late">Late (200+d)</option>
                    <option value="dry">Dry Cow</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-agri-dark mb-1">Pregnant?</label>
                  <select
                    value={formData.isPregnant ? 'yes' : 'no'}
                    onChange={(e) => setFormData({ ...formData, isPregnant: e.target.value === 'yes' })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>

                {formData.isPregnant && (
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-agri-dark mb-1">Pregnancy Month (1-10)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.pregnancyMonth}
                      onChange={(e) => setFormData({ ...formData, pregnancyMonth: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-agri-dark font-medium"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-agri-cream text-agri-forest text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-agri-primary text-xs py-2.5 px-5 shadow-sm"
                >
                  Save Animal Profile
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
    </AnimatedFarmBackground>
  );
};
