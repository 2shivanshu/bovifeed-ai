const FeedBatch = require('../models/FeedBatch');
const ImageAssessment = require('../models/ImageAssessment');
const Notification = require('../models/Notification');

// @desc    Get all feed batches for farmer
// @route   GET /api/v1/feed-batches
// @access  Private
const getBatches = async (req, res, next) => {
  try {
    const { category, qualityStatus, status, search } = req.query;
    const query = { farmerId: req.user._id };

    if (category) query.feedCategory = category;
    if (qualityStatus) query.qualityStatus = qualityStatus;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { batchNumber: { $regex: search, $options: 'i' } },
        { feedName: { $regex: search, $options: 'i' } },
        { supplier: { $regex: search, $options: 'i' } },
      ];
    }

    const batches = await FeedBatch.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: batches.length,
      batches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single feed batch with assessment history
// @route   GET /api/v1/feed-batches/:id
// @access  Private
const getBatchById = async (req, res, next) => {
  try {
    const batch = await FeedBatch.findOne({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Feed batch not found or unauthorized.',
      });
    }

    const assessments = await ImageAssessment.find({ batchId: batch._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      batch,
      assessments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new feed batch
// @route   POST /api/v1/feed-batches
// @access  Private
const createBatch = async (req, res, next) => {
  try {
    const {
      batchNumber,
      feedCategory,
      feedName,
      supplier,
      purchaseDate,
      manufacturingDate,
      expiryDate,
      quantityPurchasedKg,
      remainingQuantityKg,
      costPerKg,
      storageLocation,
      notes,
    } = req.body;

    if (!feedCategory || !feedName || quantityPurchasedKg === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide feedCategory, feedName, and quantityPurchasedKg.',
      });
    }

    const generatedBatchNumber = batchNumber || `BATCH-${Date.now().toString().slice(-6)}`;
    const remaining = remainingQuantityKg !== undefined ? remainingQuantityKg : quantityPurchasedKg;

    const batch = await FeedBatch.create({
      farmerId: req.user._id,
      batchNumber: generatedBatchNumber,
      feedCategory,
      feedName,
      supplier: supplier || 'Local Harvest',
      purchaseDate: purchaseDate || Date.now(),
      manufacturingDate: manufacturingDate || null,
      expiryDate: expiryDate || null,
      quantityPurchasedKg,
      remainingQuantityKg: remaining,
      costPerKg: costPerKg || 0,
      storageLocation: storageLocation || 'Main Store',
      status: remaining <= 0 ? 'exhausted' : remaining < (quantityPurchasedKg * 0.2) ? 'low_stock' : 'active',
      notes: notes || '',
    });

    // Check if expiring soon
    if (expiryDate) {
      const daysUntilExpiry = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
      if (daysUntilExpiry <= 7 && daysUntilExpiry >= 0) {
        await Notification.create({
          userId: req.user._id,
          title: 'Feed Expiring Soon',
          message: `Batch '${batch.batchNumber}' (${batch.feedName}) expires in ${daysUntilExpiry} days. Prioritize consumption or inspection.`,
          severity: 'warning',
          category: 'expiry',
          linkUrl: `/inventory`,
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Feed batch created successfully.',
      batch,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update feed batch
// @route   PUT /api/v1/feed-batches/:id
// @access  Private
const updateBatch = async (req, res, next) => {
  try {
    const batch = await FeedBatch.findOne({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Feed batch not found or unauthorized.',
      });
    }

    const fields = [
      'feedName',
      'feedCategory',
      'supplier',
      'purchaseDate',
      'manufacturingDate',
      'expiryDate',
      'quantityPurchasedKg',
      'remainingQuantityKg',
      'costPerKg',
      'storageLocation',
      'qualityStatus',
      'status',
      'notes',
    ];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        batch[f] = req.body[f];
      }
    });

    // Auto update status based on remaining
    if (batch.remainingQuantityKg <= 0) {
      batch.status = 'exhausted';
    } else if (batch.remainingQuantityKg < (batch.quantityPurchasedKg * 0.2)) {
      batch.status = 'low_stock';
    }

    await batch.save();

    res.json({
      success: true,
      message: 'Feed batch updated successfully.',
      batch,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete feed batch
// @route   DELETE /api/v1/feed-batches/:id
// @access  Private
const deleteBatch = async (req, res, next) => {
  try {
    const batch = await FeedBatch.findOneAndDelete({
      _id: req.params.id,
      farmerId: req.user._id,
    });

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Feed batch not found or unauthorized.',
      });
    }

    res.json({
      success: true,
      message: 'Feed batch deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get batches expiring soon or low in stock
// @route   GET /api/v1/feed-batches/alerts/expiring
// @access  Private
const getExpiringBatches = async (req, res, next) => {
  try {
    const now = new Date();
    const thirtyDaysAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const expiring = await FeedBatch.find({
      farmerId: req.user._id,
      expiryDate: { $lte: thirtyDaysAhead },
      status: { $ne: 'exhausted' },
    }).sort({ expiryDate: 1 });

    const lowStock = await FeedBatch.find({
      farmerId: req.user._id,
      status: 'low_stock',
    });

    res.json({
      success: true,
      expiringBatches: expiring,
      lowStockBatches: lowStock,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  getExpiringBatches,
};
