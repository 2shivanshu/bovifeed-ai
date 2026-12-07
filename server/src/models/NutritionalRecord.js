const mongoose = require('mongoose');

const parameterSourcesEnum = ['user_entered', 'supplier_certificate', 'lab_tested', 'icar_benchmark', 'unavailable'];

const parameterSchema = new mongoose.Schema(
  {
    value: { type: Number, default: null },
    unit: { type: String, required: true },
    source: { type: String, enum: parameterSourcesEnum, default: 'unavailable' },
    isAvailable: { type: Boolean, default: false },
    uncertainty: { type: String, default: '' },
  },
  { _id: false }
);

const nutritionalRecordSchema = new mongoose.Schema(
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
    feedName: {
      type: String,
      required: true,
      trim: true,
    },
    dryMatter: { type: parameterSchema, default: () => ({ unit: '%', source: 'unavailable', isAvailable: false }) },
    crudeProtein: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    crudeFibre: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    ndf: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    adf: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    moisture: { type: parameterSchema, default: () => ({ unit: '%', source: 'unavailable', isAvailable: false }) },
    energyTDN: { type: parameterSchema, default: () => ({ unit: '% TDN', source: 'unavailable', isAvailable: false }) },
    energyME: { type: parameterSchema, default: () => ({ unit: 'Mcal/kg', source: 'unavailable', isAvailable: false }) },
    fat: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    ash: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    calcium: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    phosphorus: { type: parameterSchema, default: () => ({ unit: '% DM', source: 'unavailable', isAvailable: false }) },
    labReportRef: {
      type: String,
      default: '',
    },
    testedDate: {
      type: Date,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('NutritionalRecord', nutritionalRecordSchema);
