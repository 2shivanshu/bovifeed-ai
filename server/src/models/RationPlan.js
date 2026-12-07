const mongoose = require('mongoose');

const rationPlanSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    animalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AnimalProfile',
      required: true,
      index: true,
    },
    planName: {
      type: String,
      trim: true,
      default: 'Daily Ration Plan',
    },
    targetNutrients: {
      dmiKg: { type: Number, required: true },
      cpGrams: { type: Number, required: true },
      tdnKg: { type: Number, required: true },
      caGrams: { type: Number, default: 0 },
      pGrams: { type: Number, default: 0 },
      roughageDmiMinKg: { type: Number, default: 0 },
    },
    ingredientsAllocated: [
      {
        feedName: { type: String, required: true },
        category: { type: String, required: true },
        quantityFreshKg: { type: Number, required: true },
        dmKg: { type: Number, required: true },
        cpGrams: { type: Number, required: true },
        tdnKg: { type: Number, required: true },
        costPerKg: { type: Number, default: 0 },
        totalCost: { type: Number, default: 0 },
      },
    ],
    summary: {
      totalFreshKg: { type: Number, default: 0 },
      totalDmKg: { type: Number, default: 0 },
      totalCpGrams: { type: Number, default: 0 },
      totalTdnKg: { type: Number, default: 0 },
      totalCostPerDay: { type: Number, default: 0 },
      roughageConcentrateRatio: { type: String, default: '60:40' },
    },
    nutritionalBalance: {
      cpDeltaGrams: { type: Number, default: 0 },
      tdnDeltaKg: { type: Number, default: 0 },
      balanceStatus: {
        type: String,
        enum: ['optimal', 'deficient', 'surplus', 'warning_acidosis_risk'],
        default: 'optimal',
      },
    },
    optimizationMethod: {
      type: String,
      enum: ['scipy_linear_programming', 'rule_based_balance', 'manual_adjustment'],
      default: 'rule_based_balance',
    },
    warnings: [String],
    recommendations: [String],
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('RationPlan', rationPlanSchema);
