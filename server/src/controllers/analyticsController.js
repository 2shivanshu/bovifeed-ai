const FeedBatch = require('../models/FeedBatch');
const AnimalProfile = require('../models/AnimalProfile');
const FarmerProfile = require('../models/FarmerProfile');
const ImageAssessment = require('../models/ImageAssessment');
const StorageAssessment = require('../models/StorageAssessment');
const Notification = require('../models/Notification');

// @desc    Get aggregated dashboard summary for authenticated farmer
// @route   GET /api/v1/analytics/dashboard-summary
// @access  Private
const getDashboardSummary = async (req, res, next) => {
  try {
    const farmerId = req.user._id;

    // Parallel counts
    const [
      totalBatches,
      animals,
      farmerProfile,
      assessments,
      storageAssessments,
      unreadNotificationsCount,
    ] = await Promise.all([
      FeedBatch.find({ farmerId }),
      AnimalProfile.find({ farmerId, active: true }),
      FarmerProfile.findOne({ userId: farmerId }),
      ImageAssessment.find({ farmerId }).sort({ createdAt: -1 }),
      StorageAssessment.find({ farmerId }).sort({ createdAt: -1 }),
      Notification.countDocuments({ userId: farmerId, isRead: false }),
    ]);

    // Quality breakdown
    const qualityCounts = {
      good: 0,
      acceptable: 0,
      poor: 0,
      potentially_spoiled: 0,
      inconclusive: 0,
    };

    assessments.forEach((a) => {
      if (qualityCounts[a.qualityCategory] !== undefined) {
        qualityCounts[a.qualityCategory]++;
      }
    });

    const totalAssessments = assessments.length;
    const goodPercent = totalAssessments > 0 ? Math.round((qualityCounts.good / totalAssessments) * 100) : 0;
    const spoiledPercent = totalAssessments > 0 ? Math.round((qualityCounts.potentially_spoiled / totalAssessments) * 100) : 0;

    // Quality distribution chart data
    const qualityChartData = [
      { name: 'Good', value: qualityCounts.good, color: '#10b981' },
      { name: 'Acceptable', value: qualityCounts.acceptable, color: '#3b82f6' },
      { name: 'Poor', value: qualityCounts.poor, color: '#f59e0b' },
      { name: 'Potentially Spoiled', value: qualityCounts.potentially_spoiled, color: '#ef4444' },
      { name: 'Inconclusive', value: qualityCounts.inconclusive, color: '#8b5cf6' },
    ];

    // Inventory category aggregation (kg remaining)
    const inventoryCategoryMap = {
      dry_fodder: 0,
      green_fodder: 0,
      silage: 0,
      concentrate: 0,
      raw_ingredient: 0,
      mineral_supplement: 0,
    };

    let totalStockKg = 0;
    let expiringCount = 0;
    const now = new Date();
    const thirtyDaysAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    totalBatches.forEach((b) => {
      totalStockKg += b.remainingQuantityKg || 0;
      if (inventoryCategoryMap[b.feedCategory] !== undefined) {
        inventoryCategoryMap[b.feedCategory] += b.remainingQuantityKg || 0;
      }
      if (b.expiryDate && new Date(b.expiryDate) <= thirtyDaysAhead && b.status !== 'exhausted') {
        expiringCount++;
      }
    });

    const inventoryChartData = [
      { category: 'Silage', stockKg: Math.round(inventoryCategoryMap.silage) },
      { category: 'Green Fodder', stockKg: Math.round(inventoryCategoryMap.green_fodder) },
      { category: 'Dry Fodder', stockKg: Math.round(inventoryCategoryMap.dry_fodder) },
      { category: 'Concentrate', stockKg: Math.round(inventoryCategoryMap.concentrate) },
      { category: 'Raw Grain/Cake', stockKg: Math.round(inventoryCategoryMap.raw_ingredient) },
    ];

    // Monthly assessment trend (last 6 months)
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthYear = d.toLocaleString('default', { month: 'short' });
      const year = d.getFullYear();
      const monthIdx = d.getMonth();

      const count = assessments.filter((a) => {
        const ad = new Date(a.createdAt);
        return ad.getMonth() === monthIdx && ad.getFullYear() === year;
      }).length;

      monthlyTrends.push({
        month: monthYear,
        assessments: count,
      });
    }

    // Storage risk stats
    const latestStorage = storageAssessments[0] || null;

    // Combine registered FarmerProfile herd counts with individually profiled AnimalProfile records
    const profiledCows = animals.filter((a) => a.species === 'cow').length;
    const profiledBuffaloes = animals.filter((a) => a.species === 'buffalo').length;
    const registeredCows = farmerProfile?.herdSize?.cows || 0;
    const registeredBuffaloes = farmerProfile?.herdSize?.buffaloes || 0;

    const cowsCount = Math.max(profiledCows, registeredCows);
    const buffaloesCount = Math.max(profiledBuffaloes, registeredBuffaloes);
    const totalAnimals = Math.max(
      animals.length,
      farmerProfile?.herdSize?.total || 0,
      cowsCount + buffaloesCount
    );

    res.json({
      success: true,
      stats: {
        totalBatches: totalBatches.length,
        totalStockKg: Math.round(totalStockKg),
        totalAnimals,
        cowsCount,
        buffaloesCount,
        profiledAnimalsCount: animals.length,
        totalAssessments,
        goodPercent,
        spoiledPercent,
        expiringCount,
        unreadNotificationsCount,
      },
      charts: {
        qualityDistribution: qualityChartData,
        inventoryDistribution: inventoryChartData,
        monthlyTrends,
      },
      latestStorageAssessment: latestStorage,
      recentAssessments: assessments.slice(0, 5),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
};
