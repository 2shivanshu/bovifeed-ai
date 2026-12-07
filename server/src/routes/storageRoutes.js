const express = require('express');
const router = express.Router();
const { evaluateStorageRisk, getStorageAssessments } = require('../controllers/storageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/evaluate', evaluateStorageRisk);
router.get('/', getStorageAssessments);

module.exports = router;
