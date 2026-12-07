const mongoose = require('mongoose');

const farmerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    farmName: {
      type: String,
      trim: true,
      default: 'My Dairy Farm',
    },
    location: {
      state: { type: String, default: 'Punjab' },
      district: { type: String, default: '' },
      village: { type: String, default: '' },
      pincode: { type: String, default: '' },
    },
    herdSize: {
      total: { type: Number, default: 0 },
      cows: { type: Number, default: 0 },
      buffaloes: { type: Number, default: 0 },
      calves: { type: Number, default: 0 },
    },
    primaryFeedSource: {
      type: String,
      enum: ['self_grown', 'market_purchase', 'mixed'],
      default: 'mixed',
    },
    hasSilageBunker: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('FarmerProfile', farmerProfileSchema);
