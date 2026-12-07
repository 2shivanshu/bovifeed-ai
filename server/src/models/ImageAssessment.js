const mongoose = require('mongoose');

const imageAssessmentSchema = new mongoose.Schema(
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
    assessmentType: {
      type: String,
      enum: ['feed', 'silage', 'adulteration'],
      required: true,
      index: true,
    },
    sampleName: {
      type: String,
      trim: true,
      default: 'Feed Sample',
    },
    originalImageUrl: {
      type: String,
      required: true,
    },
    gradCamImageUrl: {
      type: String,
      default: '',
    },
    classification: {
      type: String,
      required: true,
    },
    confidenceScore: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    qualityCategory: {
      type: String,
      enum: ['good', 'acceptable', 'poor', 'potentially_spoiled', 'inconclusive'],
      required: true,
      index: true,
    },
    visualIndicators: [
      {
        indicator: { type: String, required: true },
        severity: { type: String, enum: ['none', 'mild', 'moderate', 'severe'], default: 'none' },
        description: { type: String },
      },
    ],
    abnormalities: [String],
    foreignMaterialsDetected: [
      {
        particleType: { type: String },
        confidence: { type: Number },
        boundingBox: {
          x: Number,
          y: Number,
          width: Number,
          height: Number,
        },
        riskLevel: { type: String, enum: ['low', 'medium', 'high'] },
      },
    ],
    silageSensoryData: {
      phValue: { type: Number },
      odorType: { type: String, enum: ['pleasant_lactic', 'sweet_fruity', 'pungent_butyric', 'ammoniacal', 'moldy_musty', 'unknown'] },
      colorDescription: { type: String },
      fermentationQuality: { type: String, enum: ['excellent', 'good', 'fair', 'poor', 'inconclusive'] },
    },
    laboratoryWarning: {
      type: String,
      default: 'AI-generated visual assessments are preliminary screening tools and do not replace certified chemical or NIR laboratory testing for definitive nutritional composition, aflatoxins/mycotoxins, or chemical safety certification.',
    },
    recommendedActions: [String],
    explanation: {
      type: String,
      default: '',
    },
    modelVersion: {
      type: String,
      default: 'v1.0.0-mobilenetv3-gradcam',
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ImageAssessment', imageAssessmentSchema);
