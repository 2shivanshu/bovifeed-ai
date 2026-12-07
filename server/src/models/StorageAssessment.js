const mongoose = require('mongoose');

const storageAssessmentSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FeedBatch',
      index: true,
    },
    storageType: {
      type: String,
      enum: ['bunker_silo', 'pit_silo', 'silo_bag', 'covered_shed', 'open_air_stack', 'gunny_bags_indoor'],
      required: true,
    },
    storageDurationDays: {
      type: Number,
      required: true,
      min: 0,
    },
    approxTemperatureC: {
      type: Number,
      min: -10,
      max: 60,
    },
    approxHumidityPercent: {
      type: Number,
      min: 0,
      max: 100,
    },
    ventilationCondition: {
      type: String,
      enum: ['well_ventilated', 'moderate_ventilation', 'poor_stagnant'],
      default: 'moderate_ventilation',
    },
    rainWaterExposure: {
      type: Boolean,
      default: false,
    },
    packagingCondition: {
      type: String,
      enum: ['hermetically_sealed', 'covered_intact_tarp', 'partially_torn_cover', 'completely_exposed'],
      default: 'covered_intact_tarp',
    },
    silageSealingIntact: {
      type: Boolean,
      default: true,
    },
    daysSinceOpened: {
      type: Number,
      default: 0,
    },
    visibleIssues: [String],
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    riskCategory: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical'],
      required: true,
      index: true,
    },
    warnings: [String],
    recommendedPractices: [String],
    suggestedInspectionFrequency: {
      type: String,
      default: 'Every 3 days',
    },
    disclaimer: {
      type: String,
      default: 'This storage risk evaluation is computed entirely using rule-based algorithms on farmer-entered storage conditions. It is a software assessment and does not use physical sensors or IoT telemetry.',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('StorageAssessment', storageAssessmentSchema);
