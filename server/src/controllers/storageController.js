const StorageAssessment = require('../models/StorageAssessment');
const FeedBatch = require('../models/FeedBatch');
const Notification = require('../models/Notification');

// @desc    Evaluate storage condition risk
// @route   POST /api/v1/storage-risk/evaluate
// @access  Private
const evaluateStorageRisk = async (req, res, next) => {
  try {
    const {
      batchId,
      storageType,
      storageDurationDays,
      approxTemperatureC,
      approxHumidityPercent,
      ventilationCondition,
      rainWaterExposure,
      packagingCondition,
      silageSealingIntact,
      daysSinceOpened,
      visibleIssues,
    } = req.body;

    if (!storageType || storageDurationDays === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide storageType and storageDurationDays.',
      });
    }

    let score = 10; // Baseline
    const warnings = [];
    const recommendations = [];

    // 1. Duration factor
    const days = Number(storageDurationDays);
    if (days > 180) {
      score += 25;
      warnings.push(`Storage duration (${days} days) exceeds 6 months. High risk of nutrient oxidation, vitamin A/E depletion, and insect infestation.`);
    } else if (days > 90) {
      score += 15;
      warnings.push(`Storage duration (${days} days) exceeds 3 months. Monitor for heating and moisture condensation.`);
    }

    // 2. Temperature factor
    const temp = approxTemperatureC ? Number(approxTemperatureC) : 25;
    if (temp > 35) {
      score += 20;
      warnings.push(`High ambient temperature (~${temp}°C) accelerates fungal mycelium development and fat rancidity.`);
      recommendations.push('Improve air circulation with cross-ventilation or shade netting over storage silos.');
    } else if (temp > 28) {
      score += 10;
    }

    // 3. Humidity factor
    const humidity = approxHumidityPercent ? Number(approxHumidityPercent) : 60;
    if (humidity > 75) {
      score += 25;
      warnings.push(`Relative humidity (~${humidity}%) is above the safe threshold (70%). High risk of Aspergillus and Penicillium mold contamination.`);
      recommendations.push('Store feed bags on wooden pallets at least 1 foot away from concrete walls to prevent moisture absorption.');
    } else if (humidity > 65) {
      score += 12;
    }

    // 4. Ventilation
    if (ventilationCondition === 'poor_stagnant') {
      score += 20;
      warnings.push('Stagnant ventilation creates warm, moist microclimates that promote localized hot spots and mold.');
      recommendations.push('Open intake vents and ensure continuous passive air exchange.');
    }

    // 5. Rain exposure
    if (rainWaterExposure) {
      score += 35;
      warnings.push('CRITICAL: Feed has experienced direct water/rain penetration. Rapid microbial spoilage and heating will occur within 24-48 hours.');
      recommendations.push('Immediately segregate wet portions from dry stock; feed wet portions immediately or discard if heating has begun.');
    }

    // 6. Packaging & Silage Sealing
    if (packagingCondition === 'completely_exposed') {
      score += 25;
      warnings.push('Completely exposed feed is subject to rodent contamination, bird droppings, and ambient humidity.');
    } else if (packagingCondition === 'partially_torn_cover') {
      score += 15;
    }

    if (silageSealingIntact === false) {
      score += 30;
      warnings.push('CRITICAL: Silage plastic seal is ruptured. Oxygen ingress triggers aerobic spoilage, destroys lactic acid, and allows toxin-producing molds to multiply.');
      recommendations.push('Tape tears with heavy-duty silage repair tape immediately and re-weight with tires or gravel bags.');
    }

    // 7. Visible issues
    if (Array.isArray(visibleIssues) && visibleIssues.length > 0) {
      score += visibleIssues.length * 10;
      visibleIssues.forEach((issue) => {
        warnings.push(`Observed issue: ${issue.replace(/_/g, ' ')}`);
      });
    }

    // Clamp score 0 - 100
    const finalScore = Math.min(100, Math.max(0, score));

    let riskCategory = 'low';
    let inspectionFrequency = 'Every 7 days';

    if (finalScore >= 75) {
      riskCategory = 'critical';
      inspectionFrequency = 'Daily inspection required';
    } else if (finalScore >= 55) {
      riskCategory = 'high';
      inspectionFrequency = 'Every 2 to 3 days';
    } else if (finalScore >= 30) {
      riskCategory = 'moderate';
      inspectionFrequency = 'Every 5 days';
    }

    if (recommendations.length === 0) {
      recommendations.push('Maintain clean, dry floor conditions.');
      recommendations.push('Keep record of first-in, first-out (FIFO) inventory rotation.');
    }

    const assessment = await StorageAssessment.create({
      farmerId: req.user._id,
      batchId: batchId || null,
      storageType,
      storageDurationDays: days,
      approxTemperatureC: temp,
      approxHumidityPercent: humidity,
      ventilationCondition: ventilationCondition || 'moderate_ventilation',
      rainWaterExposure: Boolean(rainWaterExposure),
      packagingCondition: packagingCondition || 'covered_intact_tarp',
      silageSealingIntact: silageSealingIntact !== undefined ? Boolean(silageSealingIntact) : true,
      daysSinceOpened: daysSinceOpened || 0,
      visibleIssues: visibleIssues || [],
      riskScore: finalScore,
      riskCategory,
      warnings,
      recommendations,
      suggestedInspectionFrequency: inspectionFrequency,
    });

    // Alert if critical or high
    if (['high', 'critical'].includes(riskCategory)) {
      await Notification.create({
        userId: req.user._id,
        title: `${riskCategory.toUpperCase()} Storage Risk Detected`,
        message: `Storage condition evaluation indicates a risk score of ${finalScore}/100. Potential spoilage hazard.`,
        severity: riskCategory === 'critical' ? 'critical' : 'warning',
        category: 'storage',
        linkUrl: `/storage-risk`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Storage condition assessment completed.',
      assessment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get storage assessments history
// @route   GET /api/v1/storage-risk
// @access  Private
const getStorageAssessments = async (req, res, next) => {
  try {
    const assessments = await StorageAssessment.find({ farmerId: req.user._id })
      .populate('batchId', 'batchNumber feedName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  evaluateStorageRisk,
  getStorageAssessments,
};
