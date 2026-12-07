const mongoose = require('mongoose');

const animalProfileSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tagId: {
      type: String,
      required: [true, 'Animal Tag ID is required'],
      trim: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    species: {
      type: String,
      enum: ['cow', 'buffalo'],
      required: [true, 'Species is required (cow or buffalo)'],
    },
    breed: {
      type: String,
      required: true,
      trim: true,
      default: 'Crossbred',
    },
    ageMonths: {
      type: Number,
      required: [true, 'Age in months is required'],
      min: 1,
      max: 300,
    },
    bodyWeightKg: {
      type: Number,
      required: [true, 'Body weight in kg is required'],
      min: 20,
      max: 1200,
    },
    category: {
      type: String,
      enum: ['dairy_lactating', 'dry_animal', 'heifer', 'calf', 'breeding_bull'],
      default: 'dairy_lactating',
    },
    lactationStage: {
      type: String,
      enum: ['early', 'mid', 'late', 'dry', 'not_applicable'],
      default: 'mid',
    },
    dailyMilkYieldKg: {
      type: Number,
      default: 0,
      min: 0,
      max: 80,
    },
    milkFatPercentage: {
      type: Number,
      default: 4.0,
      min: 2.0,
      max: 12.0,
    },
    isPregnant: {
      type: Boolean,
      default: false,
    },
    pregnancyMonth: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    dailyFeedingFrequency: {
      type: Number,
      default: 2,
      min: 1,
      max: 5,
    },
    healthNotes: {
      type: String,
      trim: true,
      default: '',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for unique tagId per farmer
animalProfileSchema.index({ farmerId: 1, tagId: 1 }, { unique: true });

module.exports = mongoose.model('AnimalProfile', animalProfileSchema);
