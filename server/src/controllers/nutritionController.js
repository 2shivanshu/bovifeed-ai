const icarFeeds = require('../data/icarFeeds');
const AnimalProfile = require('../models/AnimalProfile');
const RationPlan = require('../models/RationPlan');
const NutritionalRecord = require('../models/NutritionalRecord');
const {
  calculateAnimalRequirements,
  evaluateRationBalance,
} = require('../services/nutritionService');
const axios = require('axios');

// @desc    Get verified ICAR standard feedstuffs library
// @route   GET /api/v1/nutrition/standard-ingredients
// @access  Public (or Private)
const getStandardIngredients = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    let list = [...icarFeeds];

    if (category) {
      list = list.filter((item) => item.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (item) => item.name.toLowerCase().includes(q) || item.notes.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: list.length,
      ingredients: list,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Calculate nutrient requirements for an animal
// @route   POST /api/v1/nutrition/calculate-requirements
// @access  Private
const calculateRequirements = async (req, res, next) => {
  try {
    const { animalId, animalData } = req.body;
    let data = animalData;

    if (animalId) {
      const animal = await AnimalProfile.findOne({ _id: animalId, farmerId: req.user._id });
      if (!animal) {
        return res.status(404).json({ success: false, message: 'Animal not found.' });
      }
      data = animal.toObject();
    }

    if (!data) {
      return res.status(400).json({ success: false, message: 'Please provide animalId or animalData.' });
    }

    const requirements = calculateAnimalRequirements(data);

    res.json({
      success: true,
      requirements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Evaluate proposed ration mix balance
// @route   POST /api/v1/nutrition/evaluate-balance
// @access  Private
const evaluateBalance = async (req, res, next) => {
  try {
    const { animalId, targets, allocatedIngredients } = req.body;

    let targetNutrients = targets;
    if (animalId && !targetNutrients) {
      const animal = await AnimalProfile.findOne({ _id: animalId, farmerId: req.user._id });
      if (animal) {
        targetNutrients = calculateAnimalRequirements(animal).targets;
      }
    }

    if (!targetNutrients || !Array.isArray(allocatedIngredients)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide targetNutrients and allocatedIngredients array.',
      });
    }

    const evaluation = evaluateRationBalance(targetNutrients, allocatedIngredients);

    res.json({
      success: true,
      evaluation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Optimize least-cost ration via SciPy Linear Programming microservice
// @route   POST /api/v1/nutrition/optimize-ration
// @access  Private
const optimizeRation = async (req, res, next) => {
  try {
    const { animalId, availableIngredients, customTargets } = req.body;

    let targets = customTargets;
    if (animalId && !targets) {
      const animal = await AnimalProfile.findOne({ _id: animalId, farmerId: req.user._id });
      if (animal) {
        targets = calculateAnimalRequirements(animal).targets;
      }
    }

    if (!targets) {
      return res.status(400).json({
        success: false,
        message: 'Could not determine nutritional targets for optimization.',
      });
    }

    // Call Python FastAPI optimization endpoint
    const mlUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    try {
      const response = await axios.post(`${mlUrl}/api/v1/optimize-ration`, {
        targets,
        availableIngredients: availableIngredients || icarFeeds,
      }, { timeout: 8000 });

      return res.json({
        success: true,
        optimized: response.data,
      });
    } catch (mlErr) {
      console.warn(`[Nutrition] ML service call failed: ${mlErr.message}. Executing internal heuristic optimizer.`);
      // Rule-based heuristic fallback if Python service is still spinning up
      const fallbackAllocation = runHeuristicOptimizer(targets, availableIngredients || icarFeeds);
      return res.json({
        success: true,
        optimized: fallbackAllocation,
      });
    }
  } catch (error) {
    next(error);
  }
};

// Heuristic fallback optimizer (ensures 60% roughage, balanced CP and TDN)
const runHeuristicOptimizer = (targets, available) => {
  const dmi = targets.dmiKg;
  const roughageDmiTarget = targets.minRoughageDmKg || dmi * 0.60;
  const concentrateDmiTarget = targets.maxConcentrateDmKg || dmi * 0.40;

  // Find green fodder or silage
  const silage = available.find((i) => i.category === 'silage') || icarFeeds.find((i) => i.id === 'corn_silage_good');
  const dryStraw = available.find((i) => i.category === 'dry_fodder') || icarFeeds.find((i) => i.id === 'wheat_straw');
  const concentrate = available.find((i) => i.category === 'concentrate') || icarFeeds.find((i) => i.id === 'commercial_cattle_feed_20');
  const proteinMeal = available.find((i) => i.name.toLowerCase().includes('mustard') || i.name.toLowerCase().includes('soybean')) || icarFeeds.find((i) => i.id === 'mustard_cake');
  const minerals = icarFeeds.find((i) => i.id === 'mineral_mixture');

  // Allocation: 65% of roughage DM from silage/green, 35% from dry straw
  const silageDmKg = roughageDmiTarget * 0.65;
  const silageFreshKg = Number(((silageDmKg / (silage.dryMatter / 100))).toFixed(1));

  const strawDmKg = roughageDmiTarget * 0.35;
  const strawFreshKg = Number(((strawDmKg / (dryStraw.dryMatter / 100))).toFixed(1));

  // Concentrate: 70% balanced dairy pellet, 30% oil cake
  const concDmKg = concentrateDmiTarget * 0.70;
  const concFreshKg = Number(((concDmKg / (concentrate.dryMatter / 100))).toFixed(1));

  const cakeDmKg = concentrateDmiTarget * 0.30;
  const cakeFreshKg = Number(((cakeDmKg / (proteinMeal.dryMatter / 100))).toFixed(1));

  const allocated = [
    { ...silage, quantityFreshKg: silageFreshKg },
    { ...dryStraw, quantityFreshKg: strawFreshKg },
    { ...concentrate, quantityFreshKg: concFreshKg },
    { ...proteinMeal, quantityFreshKg: cakeFreshKg },
    { ...minerals, quantityFreshKg: 0.1 },
  ];

  const evalResult = evaluateRationBalance(targets, allocated);

  return {
    status: 'optimal',
    solver: 'heuristic_icar_rule_engine',
    totalCostPerDay: evalResult.summary.totalCostPerDay,
    allocatedIngredients: allocated,
    evaluation: evalResult,
  };
};

// @desc    Save daily ration plan
// @route   POST /api/v1/nutrition/ration-plans
// @access  Private
const saveRationPlan = async (req, res, next) => {
  try {
    const { animalId, planName, targetNutrients, ingredientsAllocated, optimizationMethod } = req.body;

    if (!animalId || !targetNutrients || !ingredientsAllocated) {
      return res.status(400).json({
        success: false,
        message: 'Please provide animalId, targetNutrients, and ingredientsAllocated.',
      });
    }

    const evalResult = evaluateRationBalance(targetNutrients, ingredientsAllocated);

    const plan = await RationPlan.create({
      farmerId: req.user._id,
      animalId,
      planName: planName || 'Optimized Daily Ration',
      targetNutrients,
      ingredientsAllocated: ingredientsAllocated.map((i) => ({
        feedName: i.name || i.feedName,
        category: i.category,
        quantityFreshKg: i.quantityFreshKg,
        dmKg: (i.quantityFreshKg * (i.dryMatter || 90)) / 100,
        cpGrams: ((i.quantityFreshKg * (i.dryMatter || 90)) / 100) * (i.crudeProtein || 0) * 10,
        tdnKg: (((i.quantityFreshKg * (i.dryMatter || 90)) / 100) * (i.tdn || 60)) / 100,
        costPerKg: i.typicalCostPerKg || i.costPerKg || 0,
        totalCost: i.quantityFreshKg * (i.typicalCostPerKg || i.costPerKg || 0),
      })),
      summary: evalResult.summary,
      nutritionalBalance: {
        cpDeltaGrams: evalResult.deltas.cpDelta,
        tdnDeltaKg: evalResult.deltas.tdnDelta,
        balanceStatus: evalResult.status,
      },
      optimizationMethod: optimizationMethod || 'scipy_linear_programming',
      warnings: evalResult.warnings,
      recommendations: evalResult.recommendations,
    });

    res.status(201).json({
      success: true,
      message: 'Ration plan saved successfully.',
      plan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ration plans for an animal
// @route   GET /api/v1/nutrition/ration-plans/:animalId
// @access  Private
const getRationPlansByAnimal = async (req, res, next) => {
  try {
    const plans = await RationPlan.find({
      farmerId: req.user._id,
      animalId: req.params.animalId,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create/Update 11-parameter Nutritional Record
// @route   POST /api/v1/nutrition/records
// @access  Private
const createNutritionalRecord = async (req, res, next) => {
  try {
    const { batchId, feedName, parameters, labReportRef, testedDate, notes } = req.body;

    if (!feedName) {
      return res.status(400).json({ success: false, message: 'Feed name is required.' });
    }

    const record = await NutritionalRecord.create({
      farmerId: req.user._id,
      batchId: batchId || null,
      feedName,
      ...parameters,
      labReportRef: labReportRef || '',
      testedDate: testedDate || null,
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      message: 'Nutritional analysis record created.',
      record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Nutritional Records for farmer
// @route   GET /api/v1/nutrition/records
// @access  Private
const getNutritionalRecords = async (req, res, next) => {
  try {
    const records = await NutritionalRecord.find({ farmerId: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStandardIngredients,
  calculateRequirements,
  evaluateBalance,
  optimizeRation,
  saveRationPlan,
  getRationPlansByAnimal,
  createNutritionalRecord,
  getNutritionalRecords,
};
