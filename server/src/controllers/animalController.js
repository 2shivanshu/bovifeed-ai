const AnimalProfile = require('../models/AnimalProfile');
const FarmerProfile = require('../models/FarmerProfile');
const { calculateAnimalRequirements } = require('../services/nutritionService');

// @desc    Get all animals belonging to authenticated farmer
// @route   GET /api/v1/animals
// @access  Private
const getAnimals = async (req, res, next) => {
  try {
    const { species, category, lactationStage, search } = req.query;
    const query = { farmerId: req.user._id, active: true };

    if (species) query.species = species;
    if (category) query.category = category;
    if (lactationStage) query.lactationStage = lactationStage;
    if (search) {
      query.$or = [
        { tagId: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { breed: { $regex: search, $options: 'i' } },
      ];
    }

    const animals = await AnimalProfile.find(query).sort({ createdAt: -1 });

    // Include quick requirements summary for each
    const animalsWithRequirements = animals.map((a) => {
      const obj = a.toObject();
      const reqs = calculateAnimalRequirements(obj);
      return {
        ...obj,
        nutritionalRequirements: reqs.targets,
      };
    });

    res.json({
      success: true,
      count: animals.length,
      animals: animalsWithRequirements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single animal by ID with full requirements
// @route   GET /api/v1/animals/:id
// @access  Private
const getAnimalById = async (req, res, next) => {
  try {
    const animal = await AnimalProfile.findOne({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal record not found or unauthorized.',
      });
    }

    const requirements = calculateAnimalRequirements(animal);

    res.json({
      success: true,
      animal,
      requirements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new animal profile
// @route   POST /api/v1/animals
// @access  Private
const createAnimal = async (req, res, next) => {
  try {
    const {
      tagId,
      name,
      species,
      breed,
      ageMonths,
      bodyWeightKg,
      category,
      lactationStage,
      dailyMilkYieldKg,
      milkFatPercentage,
      isPregnant,
      pregnancyMonth,
      dailyFeedingFrequency,
      healthNotes,
    } = req.body;

    if (!tagId || !species || !bodyWeightKg || !ageMonths) {
      return res.status(400).json({
        success: false,
        message: 'Please provide tagId, species, ageMonths, and bodyWeightKg.',
      });
    }

    const existing = await AnimalProfile.findOne({ farmerId: req.user._id, tagId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `An animal with Tag ID '${tagId}' already exists in your herd.`,
      });
    }

    const animal = await AnimalProfile.create({
      farmerId: req.user._id,
      tagId,
      name: name || `Animal #${tagId}`,
      species,
      breed: breed || (species === 'buffalo' ? 'Murrah' : 'Crossbred'),
      ageMonths,
      bodyWeightKg,
      category: category || 'dairy_lactating',
      lactationStage: lactationStage || 'mid',
      dailyMilkYieldKg: dailyMilkYieldKg || 0,
      milkFatPercentage: milkFatPercentage || (species === 'buffalo' ? 6.5 : 4.0),
      isPregnant: Boolean(isPregnant),
      pregnancyMonth: pregnancyMonth || 0,
      dailyFeedingFrequency: dailyFeedingFrequency || 2,
      healthNotes: healthNotes || '',
    });

    // Update farmer profile herd totals
    await updateFarmerHerdCount(req.user._id);

    const requirements = calculateAnimalRequirements(animal);

    res.status(201).json({
      success: true,
      message: 'Animal profile created successfully.',
      animal,
      requirements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update animal profile
// @route   PUT /api/v1/animals/:id
// @access  Private
const updateAnimal = async (req, res, next) => {
  try {
    let animal = await AnimalProfile.findOne({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal record not found or unauthorized.',
      });
    }

    const allowedUpdates = [
      'name',
      'breed',
      'ageMonths',
      'bodyWeightKg',
      'category',
      'lactationStage',
      'dailyMilkYieldKg',
      'milkFatPercentage',
      'isPregnant',
      'pregnancyMonth',
      'dailyFeedingFrequency',
      'healthNotes',
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        animal[field] = req.body[field];
      }
    });

    await animal.save();
    await updateFarmerHerdCount(req.user._id);

    const requirements = calculateAnimalRequirements(animal);

    res.json({
      success: true,
      message: 'Animal profile updated successfully.',
      animal,
      requirements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete animal profile (soft delete)
// @route   DELETE /api/v1/animals/:id
// @access  Private
const deleteAnimal = async (req, res, next) => {
  try {
    const animal = await AnimalProfile.findOneAndDelete({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal record not found or unauthorized.',
      });
    }

    await updateFarmerHerdCount(req.user._id);

    res.json({
      success: true,
      message: 'Animal record deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Helper: sync herd count to farmer profile without overwriting larger registered totals
const updateFarmerHerdCount = async (farmerId) => {
  const [animals, existingProfile] = await Promise.all([
    AnimalProfile.find({ farmerId, active: true }),
    FarmerProfile.findOne({ userId: farmerId }),
  ]);

  const profiledCows = animals.filter((a) => a.species === 'cow').length;
  const profiledBuffaloes = animals.filter((a) => a.species === 'buffalo').length;
  const profiledCalves = animals.filter((a) => a.category === 'calf').length;

  const cows = Math.max(existingProfile?.herdSize?.cows || 0, profiledCows);
  const buffaloes = Math.max(existingProfile?.herdSize?.buffaloes || 0, profiledBuffaloes);
  const calves = Math.max(existingProfile?.herdSize?.calves || 0, profiledCalves);
  const total = Math.max(existingProfile?.herdSize?.total || 0, animals.length, cows + buffaloes);

  await FarmerProfile.findOneAndUpdate(
    { userId: farmerId },
    {
      'herdSize.total': total,
      'herdSize.cows': cows,
      'herdSize.buffaloes': buffaloes,
      'herdSize.calves': calves,
    }
  );
};

module.exports = {
  getAnimals,
  getAnimalById,
  createAnimal,
  updateAnimal,
  deleteAnimal,
};
