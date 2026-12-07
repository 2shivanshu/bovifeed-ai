require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const AnimalProfile = require('../models/AnimalProfile');
const FeedBatch = require('../models/FeedBatch');
const ImageAssessment = require('../models/ImageAssessment');
const StorageAssessment = require('../models/StorageAssessment');
const Notification = require('../models/Notification');
const ChatConversation = require('../models/ChatConversation');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai_cattle_db');
    console.log('[Seed] Connected to MongoDB');

    // Clean existing demo farmer data if present
    const existing = await User.findOne({ email: 'farmer.sharma@example.com' });
    if (existing) {
      await User.deleteOne({ _id: existing._id });
      await FarmerProfile.deleteMany({ userId: existing._id });
      await AnimalProfile.deleteMany({ farmerId: existing._id });
      await FeedBatch.deleteMany({ farmerId: existing._id });
      await ImageAssessment.deleteMany({ farmerId: existing._id });
      await StorageAssessment.deleteMany({ farmerId: existing._id });
      await Notification.deleteMany({ userId: existing._id });
      await ChatConversation.deleteMany({ userId: existing._id });
      console.log('[Seed] Cleared old demo farmer data');
    }

    // 1. Create Demo Farmer
    const user = await User.create({
      name: 'Ramesh Sharma',
      email: 'farmer.sharma@example.com',
      password: 'FarmerPass@2026',
      phone: '+91 98765 12340',
      language: 'en',
      role: 'farmer',
    });

    const profile = await FarmerProfile.create({
      userId: user._id,
      farmName: 'Sharma Dairy Farm & Silage Hub',
      location: {
        state: 'Punjab',
        district: 'Ludhiana',
        village: 'Khanna Kalan',
        pincode: '141401',
      },
      herdSize: {
        total: 5,
        cows: 3,
        buffaloes: 2,
        calves: 0,
      },
      primaryFeedSource: 'mixed',
      hasSilageBunker: true,
    });

    // 2. Create 5 Animals
    const animals = await AnimalProfile.create([
      {
        farmerId: user._id,
        tagId: 'TAG-101',
        name: 'Kamdhenu',
        species: 'cow',
        breed: 'Crossbred HF',
        ageMonths: 42,
        bodyWeightKg: 480,
        category: 'dairy_lactating',
        lactationStage: 'mid',
        dailyMilkYieldKg: 16.0,
        milkFatPercentage: 4.1,
        isPregnant: false,
        pregnancyMonth: 0,
      },
      {
        farmerId: user._id,
        tagId: 'TAG-102',
        name: 'Lakshmi',
        species: 'buffalo',
        breed: 'Murrah',
        ageMonths: 54,
        bodyWeightKg: 560,
        category: 'dairy_lactating',
        lactationStage: 'early',
        dailyMilkYieldKg: 12.0,
        milkFatPercentage: 6.8,
        isPregnant: false,
        pregnancyMonth: 0,
      },
      {
        farmerId: user._id,
        tagId: 'TAG-103',
        name: 'Gauri',
        species: 'cow',
        breed: 'Sahiwal',
        ageMonths: 36,
        bodyWeightKg: 390,
        category: 'dairy_lactating',
        lactationStage: 'mid',
        dailyMilkYieldKg: 9.5,
        milkFatPercentage: 4.6,
        isPregnant: true,
        pregnancyMonth: 3,
      },
      {
        farmerId: user._id,
        tagId: 'TAG-104',
        name: 'Radha',
        species: 'cow',
        breed: 'Gir Indigenous',
        ageMonths: 48,
        bodyWeightKg: 430,
        category: 'dairy_lactating',
        lactationStage: 'late',
        dailyMilkYieldKg: 8.0,
        milkFatPercentage: 4.8,
        isPregnant: true,
        pregnancyMonth: 5,
      },
      {
        farmerId: user._id,
        tagId: 'TAG-105',
        name: 'Nandini',
        species: 'buffalo',
        breed: 'Nili-Ravi',
        ageMonths: 38,
        bodyWeightKg: 520,
        category: 'dry_animal',
        lactationStage: 'dry',
        dailyMilkYieldKg: 0,
        milkFatPercentage: 6.5,
        isPregnant: true,
        pregnancyMonth: 8,
      },
    ]);

    // 3. Create Feed Batches
    const batches = await FeedBatch.create([
      {
        farmerId: user._id,
        batchNumber: 'BATCH-2601',
        feedCategory: 'silage',
        feedName: 'Spring Corn Silage (Compacted)',
        supplier: 'Self-Harvest Bunkers',
        quantityPurchasedKg: 5000,
        remainingQuantityKg: 3850,
        costPerKg: 5.5,
        storageLocation: 'Silo Bunker 1',
        qualityStatus: 'good',
        status: 'active',
        expiryDate: new Date(Date.now() + 150 * 24 * 60 * 60 * 1000),
      },
      {
        farmerId: user._id,
        batchNumber: 'BATCH-2602',
        feedCategory: 'dry_fodder',
        feedName: 'Wheat Straw (Turi / Bhusa)',
        supplier: 'Local Farm Harvest',
        quantityPurchasedKg: 3000,
        remainingQuantityKg: 2400,
        costPerKg: 8.0,
        storageLocation: 'Covered Dry Shed A',
        qualityStatus: 'acceptable',
        status: 'active',
        expiryDate: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000),
      },
      {
        farmerId: user._id,
        batchNumber: 'BATCH-2603',
        feedCategory: 'concentrate',
        feedName: 'Commercial Dairy Pellet (20% CP)',
        supplier: 'Amul Cattle Feed Depot',
        quantityPurchasedKg: 1500,
        remainingQuantityKg: 1100,
        costPerKg: 25.0,
        storageLocation: 'Feed Store Pallet 2',
        qualityStatus: 'good',
        status: 'active',
        expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      },
      {
        farmerId: user._id,
        batchNumber: 'BATCH-2604',
        feedCategory: 'concentrate',
        feedName: 'Mustard Oil Cake (Sarson Khali)',
        supplier: 'Khanna Oil Expellers',
        quantityPurchasedKg: 800,
        remainingQuantityKg: 520,
        costPerKg: 28.0,
        storageLocation: 'Store Room 1',
        qualityStatus: 'good',
        status: 'active',
        expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      },
    ]);

    // 4. Create Assessments
    await ImageAssessment.create([
      {
        farmerId: user._id,
        batchId: batches[0]._id,
        assessmentType: 'silage',
        sampleName: 'Spring Corn Silage Quality Check',
        originalImageUrl: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=600',
        classification: 'Good Quality Silage',
        confidenceScore: 0.92,
        qualityCategory: 'good',
        visualIndicators: [
          { indicator: 'Golden-Green Uniformity', severity: 'none', description: 'Excellent lactic fermentation preservation with low heat damage.' },
        ],
        silageSensoryData: {
          phValue: 3.9,
          odorType: 'pleasant_lactic',
          fermentationQuality: 'excellent',
        },
        explanation: 'The sample exhibits optimal golden-green olive hue and pleasant acidic odor characteristic of high lactic acid fermentation.',
        recommendedActions: ['Keep silo face clean and remove only daily feeding quantity to limit aerobic exposure.'],
      },
      {
        farmerId: user._id,
        batchId: batches[1]._id,
        assessmentType: 'feed',
        sampleName: 'Dry Wheat Straw Screen',
        originalImageUrl: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=600',
        classification: 'Acceptable Dry Fodder',
        confidenceScore: 0.84,
        qualityCategory: 'acceptable',
        visualIndicators: [
          { indicator: 'Dry Fibrous Stalks', severity: 'none', description: 'Standard dry matter content, free of visible mold patches.' }
        ],
        explanation: 'Straw displays normal straw-yellow coloration and dry fibrous integrity suitable as basal fiber source.',
        recommendedActions: ['Store elevated on wooden pallets away from damp concrete.'],
      },
      {
        farmerId: user._id,
        batchId: batches[2]._id,
        assessmentType: 'adulteration',
        sampleName: 'Concentrate Pellet Purity Check',
        originalImageUrl: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600',
        classification: 'Clean Feed Surface',
        confidenceScore: 0.94,
        qualityCategory: 'good',
        foreignMaterialsDetected: [],
        explanation: 'Screening did not detect abnormal high-contrast macro particles (stones, sand aggregate, plastic twine).',
        recommendedActions: ['Perform weekly water suspension test as precautionary check.'],
      },
    ]);

    // 5. Storage Assessment
    await StorageAssessment.create({
      farmerId: user._id,
      batchId: batches[0]._id,
      storageType: 'bunker_silo',
      storageDurationDays: 45,
      approxTemperatureC: 28,
      approxHumidityPercent: 65,
      ventilationCondition: 'well_ventilated',
      rainWaterExposure: false,
      packagingCondition: 'covered_intact_tarp',
      silageSealingIntact: true,
      riskScore: 22,
      riskCategory: 'low',
      warnings: [],
      recommendations: [
        'Maintain plastic tarp weights across bunker edges.',
        'Inspect silage face every 5 days for signs of aerobic yeast warming.',
      ],
      suggestedInspectionFrequency: 'Every 7 days',
    });

    // 6. Notifications
    await Notification.create([
      {
        userId: user._id,
        title: 'Welcome to CattleFeed AI Pro',
        message: 'Your dairy farm dashboard is configured with ICAR (2013) precision nutrition equations.',
        severity: 'info',
        category: 'system',
        isRead: false,
      },
      {
        userId: user._id,
        title: 'Feed Inventory Received',
        message: '5,000 kg of Spring Corn Silage registered in Silo Bunker 1.',
        severity: 'info',
        category: 'inventory',
        isRead: true,
      },
    ]);

    console.log('[Seed] Database successfully seeded with demo farm data!');
    console.log('[Seed] Login Credentials: farmer.sharma@example.com / FarmerPass@2026');
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exit(1);
  }
};

seedData();
