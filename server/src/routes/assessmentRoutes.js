const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const {
  assessFeedImage,
  assessSilageImage,
  assessAdulteration,
  getAssessments,
  getAssessmentById,
} = require('../controllers/assessmentController');

router.use(protect);

router.post('/feed-image', upload.single('image'), assessFeedImage);
router.post('/silage-image', upload.single('image'), assessSilageImage);
router.post('/adulteration', upload.single('image'), assessAdulteration);

router.get('/', getAssessments);
router.get('/:id', getAssessmentById);

module.exports = router;
