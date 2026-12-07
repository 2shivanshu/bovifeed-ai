const express = require('express');
const router = express.Router();
const {
  getStandardIngredients,
  calculateRequirements,
  evaluateBalance,
  optimizeRation,
  saveRationPlan,
  getRationPlansByAnimal,
  createNutritionalRecord,
  getNutritionalRecords,
} = require('../controllers/nutritionController');
const { protect } = require('../middleware/authMiddleware');

// Public or protected reference feed library
router.get('/standard-ingredients', getStandardIngredients);

// Protected nutrition operations
router.use(protect);

router.post('/calculate-requirements', calculateRequirements);
router.post('/evaluate-balance', evaluateBalance);
router.post('/optimize-ration', optimizeRation);
router.post('/ration-plans', saveRationPlan);
router.get('/ration-plans/:animalId', getRationPlansByAnimal);

router.route('/records')
  .get(getNutritionalRecords)
  .post(createNutritionalRecord);

module.exports = router;
