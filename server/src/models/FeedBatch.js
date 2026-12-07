const mongoose = require('mongoose');

const feedBatchSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    batchNumber: {
      type: String,
      required: true,
      trim: true,
    },
    feedCategory: {
      type: String,
      enum: ['dry_fodder', 'green_fodder', 'silage', 'concentrate', 'raw_ingredient', 'mineral_supplement'],
      required: true,
      index: true,
    },
    feedName: {
      type: String,
      required: true,
      trim: true,
    },
    supplier: {
      type: String,
      trim: true,
      default: 'Local / Farm Harvested',
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    manufacturingDate: {
      type: Date,
    },
    expiryDate: {
      type: Date,
      index: true,
    },
    quantityPurchasedKg: {
      type: Number,
      required: true,
      min: 0,
    },
    remainingQuantityKg: {
      type: Number,
      required: true,
      min: 0,
    },
    costPerKg: {
      type: Number,
      default: 0,
      min: 0,
    },
    storageLocation: {
      type: String,
      trim: true,
      default: 'Main Store',
    },
    batchImageUrl: {
      type: String,
      default: '',
    },
    qualityStatus: {
      type: String,
      enum: ['not_assessed', 'good', 'acceptable', 'poor', 'spoiled', 'inconclusive'],
      default: 'not_assessed',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'low_stock', 'exhausted', 'quarantined'],
      default: 'active',
      index: true,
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

feedBatchSchema.index({ farmerId: 1, batchNumber: 1 });

module.exports = mongoose.model('FeedBatch', feedBatchSchema);
