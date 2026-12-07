/**
 * Validated Nutritional Requirement Engine based on ICAR (2013) & NRC (2001) standards
 * for Dairy Cows (Crossbred and Indigenous) and Dairy Buffaloes.
 */

// Calculate 4% Fat Corrected Milk (Gaines formula)
const calculate4PercentFCM = (milkYieldKg, fatPercentage) => {
  return (0.4 + 0.15 * fatPercentage) * milkYieldKg;
};

// Calculate 6% Fat Corrected Milk (for Buffaloes - Rice et al.)
const calculate6PercentFCM = (milkYieldKg, fatPercentage) => {
  return (0.28 + 0.12 * fatPercentage) * milkYieldKg;
};

/**
 * Calculate complete daily nutrient requirements for an animal.
 * @param {Object} animal - AnimalProfile document or plain object
 * @returns {Object} Comprehensive nutrient demand targets
 */
const calculateAnimalRequirements = (animal) => {
  const {
    species,
    bodyWeightKg = 450,
    dailyMilkYieldKg = 0,
    milkFatPercentage = 4.0,
    lactationStage = 'mid',
    isPregnant = false,
    pregnancyMonth = 0,
    category = 'dairy_lactating',
  } = animal;

  const bw = Math.max(30, Number(bodyWeightKg));
  const milk = Math.max(0, Number(dailyMilkYieldKg));
  const fat = Math.max(2.0, Number(milkFatPercentage));
  const metabolicWeight = Math.pow(bw, 0.75); // W^0.75

  let dmiKg = 0;
  let cpMaintenanceGrams = 0;
  let cpProductionGrams = 0;
  let cpPregnancyGrams = 0;

  let tdnMaintenanceKg = 0;
  let tdnProductionKg = 0;
  let tdnPregnancyKg = 0;

  let caGrams = 0;
  let pGrams = 0;

  // 1. Dry Matter Intake (DMI) Calculation
  if (species === 'buffalo') {
    const fcm6 = calculate6PercentFCM(milk, fat);
    // ICAR Buffalo standard: ~2.8% of BW base + 0.1 * 6% FCM
    dmiKg = 0.028 * bw + 0.1 * fcm6;
  } else {
    // Dairy Cow standard
    const fcm4 = calculate4PercentFCM(milk, fat);
    // ICAR 2013: 2.5% BW + 0.1 * 4% FCM
    dmiKg = 0.025 * bw + 0.1 * fcm4;
  }

  // Adjust DMI for early lactation (rumen intake lag in first 60-90 days)
  if (lactationStage === 'early' && milk > 0) {
    dmiKg = dmiKg * 0.92; // Appetite is typically 8-10% lower in early lactation
  }

  // 2. Crude Protein (CP) Requirement
  // Maintenance: ~5.5 g CP per kg metabolic body weight (ICAR 2013)
  cpMaintenanceGrams = 5.5 * metabolicWeight;

  // Milk Production CP:
  if (species === 'buffalo') {
    // Buffalo milk has higher protein (3.8-4.2%), requires ~105g CP/kg milk
    cpProductionGrams = milk * 105;
  } else {
    // Cow milk (3.2-3.4% protein), requires ~88g CP/kg 4% FCM
    const fcm4 = calculate4PercentFCM(milk, fat);
    cpProductionGrams = fcm4 * 88;
  }

  // Pregnancy CP (especially 7th to 9th/10th month):
  if (isPregnant && pregnancyMonth >= 7) {
    // Additional fetal growth & colostrogenesis demand
    cpPregnancyGrams = 250 + (pregnancyMonth - 7) * 50; // 250g to 350g/day
  }

  const totalCpGrams = Math.round(cpMaintenanceGrams + cpProductionGrams + cpPregnancyGrams);

  // 3. Energy Requirement (TDN - Total Digestible Nutrients)
  // Maintenance: ~35 g TDN per kg metabolic body weight (ICAR 2013)
  tdnMaintenanceKg = (35.0 * metabolicWeight) / 1000.0;

  // Milk Production TDN:
  if (species === 'buffalo') {
    tdnProductionKg = milk * 0.380; // 380g TDN per kg buffalo milk
  } else {
    tdnProductionKg = milk * 0.325; // 325g TDN per kg cow milk (4% fat)
  }

  // Pregnancy TDN:
  if (isPregnant && pregnancyMonth >= 7) {
    tdnPregnancyKg = 1.0 + (pregnancyMonth - 7) * 0.25; // 1.0kg to 1.5kg TDN
  }

  const totalTdnKg = Number((tdnMaintenanceKg + tdnProductionKg + tdnPregnancyKg).toFixed(2));

  // 4. Calcium (Ca) and Phosphorus (P)
  // Maintenance Ca ~20g, P ~15g for ~450kg animal
  const caMaint = 0.045 * bw; // ~20g for 450kg
  const pMaint = 0.033 * bw;  // ~15g for 450kg

  // Production: Cow milk has ~1.2g Ca and ~0.9g P / kg; Buffalo has ~1.6g Ca and ~1.1g P / kg
  const caProd = species === 'buffalo' ? milk * 1.6 : milk * 1.25;
  const pProd = species === 'buffalo' ? milk * 1.1 : milk * 0.9;

  const caPreg = (isPregnant && pregnancyMonth >= 7) ? 12 : 0;
  const pPreg = (isPregnant && pregnancyMonth >= 7) ? 8 : 0;

  caGrams = Math.round(caMaint + caProd + caPreg);
  pGrams = Math.round(pMaint + pProd + pPreg);

  // 5. Rumen Health Minimum Roughage Requirement
  // At least 60% of total DM intake must be roughage (green fodder, silage, dry straw)
  const minRoughageDmKg = Number((dmiKg * 0.60).toFixed(2));
  const maxConcentrateDmKg = Number((dmiKg * 0.40).toFixed(2));

  return {
    species,
    bodyWeightKg: bw,
    dailyMilkYieldKg: milk,
    lactationStage,
    isPregnant,
    pregnancyMonth,
    targets: {
      dmiKg: Number(dmiKg.toFixed(2)),
      cpGrams: totalCpGrams,
      cpMaintenanceGrams: Math.round(cpMaintenanceGrams),
      cpProductionGrams: Math.round(cpProductionGrams),
      cpPregnancyGrams: Math.round(cpPregnancyGrams),
      tdnKg: totalTdnKg,
      tdnMaintenanceKg: Number(tdnMaintenanceKg.toFixed(2)),
      tdnProductionKg: Number(tdnProductionKg.toFixed(2)),
      tdnPregnancyKg: Number(tdnPregnancyKg.toFixed(2)),
      caGrams,
      pGrams,
      minRoughageDmKg,
      maxConcentrateDmKg,
    },
    scientificReference: 'ICAR (2013) Nutrient Requirements of Cattle and Buffalo & NRC (2001)',
  };
};

/**
 * Evaluate a proposed feed ration against an animal's target requirements.
 */
const evaluateRationBalance = (targets, allocatedIngredients) => {
  let totalFreshKg = 0;
  let totalDmKg = 0;
  let totalCpGrams = 0;
  let totalTdnKg = 0;
  let totalCaGrams = 0;
  let totalPGrams = 0;
  let totalCost = 0;
  let roughageDmKg = 0;
  let concentrateDmKg = 0;

  allocatedIngredients.forEach((item) => {
    const freshKg = Number(item.quantityFreshKg || 0);
    const dmPercent = Number(item.dryMatter || 90);
    const dmKg = (freshKg * dmPercent) / 100;
    const cpGrams = (dmKg * Number(item.crudeProtein || 0) * 10); // % * 10 = g/kg DM
    const tdnKg = (dmKg * Number(item.tdn || 60)) / 100;
    const caGrams = (dmKg * Number(item.ca || 0) * 10);
    const pGrams = (dmKg * Number(item.p || 0) * 10);
    const cost = freshKg * Number(item.costPerKg || 0);

    totalFreshKg += freshKg;
    totalDmKg += dmKg;
    totalCpGrams += cpGrams;
    totalTdnKg += tdnKg;
    totalCaGrams += caGrams;
    totalPGrams += pGrams;
    totalCost += cost;

    if (['green_fodder', 'silage', 'dry_fodder'].includes(item.category)) {
      roughageDmKg += dmKg;
    } else {
      concentrateDmKg += dmKg;
    }
  });

  const dmiDelta = Number((totalDmKg - targets.dmiKg).toFixed(2));
  const cpDelta = Math.round(totalCpGrams - targets.cpGrams);
  const tdnDelta = Number((totalTdnKg - targets.tdnKg).toFixed(2));
  const caDelta = Math.round(totalCaGrams - targets.caGrams);
  const pDelta = Math.round(totalPGrams - targets.pGrams);

  const warnings = [];
  const recommendations = [];

  // Rumen health & Acidosis warning
  const roughageRatio = totalDmKg > 0 ? (roughageDmKg / totalDmKg) * 100 : 0;
  if (roughageRatio < 55 && totalDmKg > 0) {
    warnings.push('CRITICAL: Roughage Dry Matter is below 55% of total diet. High risk of Subacute Ruminal Acidosis (SARA), displaced abomasum, and milk fat depression.');
    recommendations.push('Increase green fodder, corn silage, or chopped dry straw immediately to provide effective rumen fiber.');
  }

  // Protein deficit
  if (cpDelta < -150) {
    warnings.push(`Crude Protein deficit of ${Math.abs(cpDelta)}g per day. Can reduce milk production and cause body condition loss.`);
    recommendations.push('Incorporate high-protein oil cakes such as Mustard Cake (35% CP) or Soybean Meal (46% CP).');
  } else if (cpDelta > 400) {
    warnings.push(`Excess Crude Protein by ${cpDelta}g per day. Causes energy wastage (converting ammonia to urea in liver) and reproductive stress.`);
    recommendations.push('Reduce expensive high-protein supplements and replace with balanced grains or quality forage.');
  }

  // Energy deficit
  if (tdnDelta < -0.8) {
    warnings.push(`Energy (TDN) deficit of ${Math.abs(tdnDelta)} kg per day. Risk of negative energy balance and ketosis.`);
    recommendations.push('Increase energy-dense feeds like cracked maize, barley, or high-starch corn silage.');
  }

  // Mineral ratio (Ca:P)
  const caPRatio = totalPGrams > 0 ? (totalCaGrams / totalPGrams).toFixed(1) : 0;
  if (caPRatio < 1.4 && totalPGrams > 0) {
    warnings.push(`Calcium to Phosphorus ratio is distorted (${caPRatio}:1). Optimum ratio is 1.5:1 to 2.0:1.`);
    recommendations.push('Supplement 50g-100g of chelated area-specific mineral mixture or calcium carbonate daily.');
  }

  return {
    summary: {
      totalFreshKg: Number(totalFreshKg.toFixed(2)),
      totalDmKg: Number(totalDmKg.toFixed(2)),
      totalCpGrams: Math.round(totalCpGrams),
      totalTdnKg: Number(totalTdnKg.toFixed(2)),
      totalCaGrams: Math.round(totalCaGrams),
      totalPGrams: Math.round(totalPGrams),
      totalCostPerDay: Number(totalCost.toFixed(2)),
      roughagePercent: Number(roughageRatio.toFixed(1)),
      concentratePercent: Number((100 - roughageRatio).toFixed(1)),
      roughageConcentrateRatio: `${Math.round(roughageRatio)}:${Math.round(100 - roughageRatio)}`,
      caPRatio: `${caPRatio}:1`,
    },
    deltas: {
      dmiDelta,
      cpDelta,
      tdnDelta,
      caDelta,
      pDelta,
    },
    warnings,
    recommendations,
    status: warnings.length === 0 ? 'optimal' : warnings.some((w) => w.startsWith('CRITICAL')) ? 'warning_acidosis_risk' : cpDelta < 0 || tdnDelta < 0 ? 'deficient' : 'surplus',
  };
};

module.exports = {
  calculateAnimalRequirements,
  evaluateRationBalance,
  calculate4PercentFCM,
  calculate6PercentFCM,
};
