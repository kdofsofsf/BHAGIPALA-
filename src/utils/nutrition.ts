import { ACHIEVEMENTS } from '../data/achievements';
import type {
  AchievementDef,
  IntakeLogEntry,
  Product,
  UserHealthProfile,
  UserProgressStats,
} from '../types';

export interface DailyNutritionTotals {
  calories: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  fatG: number;
  vitaminCMg: number;
  ironMg: number;
  calciumMg: number;
  potassiumMg: number;
}

export function extractNutrientAmount(
  product: Product,
  nutrientKeyword: string
): number {
  const lower = nutrientKeyword.toLowerCase();
  const v = product.nutrition.vitamins.find((item) =>
    item.name.toLowerCase().includes(lower)
  );
  if (v) return v.amount;
  const m = product.nutrition.minerals.find((item) =>
    item.name.toLowerCase().includes(lower)
  );
  if (m) return m.amount;
  return 0;
}

export function createIntakeEntry(
  product: Product,
  servings = 1,
  id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
): IntakeLogEntry {
  const safeServings = Math.max(0.25, servings);
  return {
    id,
    productId: product.id,
    productName: product.name,
    servings: safeServings,
    loggedAt: new Date().toISOString(),
    calories: Math.round(product.nutrition.calories * safeServings),
    proteinG: round1(product.nutrition.proteinG * safeServings),
    carbsG: round1(product.nutrition.carbsG * safeServings),
    fiberG: round1(product.nutrition.fiberG * safeServings),
    fatG: round1(product.nutrition.fatG * safeServings),
    vitaminCMg: round1(extractNutrientAmount(product, 'vitamin c') * safeServings),
    ironMg: round1(extractNutrientAmount(product, 'iron') * safeServings),
    calciumMg: round1(extractNutrientAmount(product, 'calcium') * safeServings),
    potassiumMg: Math.round(extractNutrientAmount(product, 'potassium') * safeServings),
  };
}

export function aggregateDailyIntake(
  entries: IntakeLogEntry[]
): DailyNutritionTotals {
  const totals: DailyNutritionTotals = {
    calories: 0,
    proteinG: 0,
    carbsG: 0,
    fiberG: 0,
    fatG: 0,
    vitaminCMg: 0,
    ironMg: 0,
    calciumMg: 0,
    potassiumMg: 0,
  };

  for (const e of entries) {
    totals.calories += e.calories;
    totals.proteinG += e.proteinG;
    totals.carbsG += e.carbsG;
    totals.fiberG += e.fiberG;
    totals.fatG += e.fatG;
    totals.vitaminCMg += e.vitaminCMg;
    totals.ironMg += e.ironMg;
    totals.calciumMg += e.calciumMg;
    totals.potassiumMg += e.potassiumMg;
  }

  return {
    calories: Math.round(totals.calories),
    proteinG: round1(totals.proteinG),
    carbsG: round1(totals.carbsG),
    fiberG: round1(totals.fiberG),
    fatG: round1(totals.fatG),
    vitaminCMg: round1(totals.vitaminCMg),
    ironMg: round1(totals.ironMg),
    calciumMg: Math.round(totals.calciumMg),
    potassiumMg: Math.round(totals.potassiumMg),
  };
}

export function percentOfTarget(actual: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(200, Math.round((actual / target) * 100));
}

export interface PersonalizedHealthInsight {
  matchLabel: 'Strong Match' | 'Good Fit' | 'Moderate Fit';
  headline: string;
  reasons: string[];
  recommendedPortion: string;
  smartPairing: string;
  dailyGapContribution: string;
}

export function getPersonalizedHealthInsight(
  product: Product,
  profile: UserHealthProfile,
  dailyTotals: DailyNutritionTotals
): PersonalizedHealthInsight {
  const n = product.nutrition;
  const vitC = extractNutrientAmount(product, 'vitamin c');
  const iron = extractNutrientAmount(product, 'iron');
  const calcium = extractNutrientAmount(product, 'calcium');
  const potassium = extractNutrientAmount(product, 'potassium');
  const magnesium = extractNutrientAmount(product, 'magnesium');

  let score = 50;
  const reasons: string[] = [];

  if (profile.goal === 'muscle') {
    if (n.proteinG >= 10) {
      score += 32;
      reasons.push(`Delivers ${n.proteinG}g protein per ${n.servingSizeLabel} to support muscle repair.`);
    } else if (n.proteinG >= 2.5) {
      score += 14;
      reasons.push(`Adds ${n.proteinG}g clean plant protein alongside recovery micronutrients.`);
    }
    if (magnesium >= 50) {
      score += 12;
      reasons.push(`Rich in magnesium (${magnesium} mg) for neuromuscular recovery.`);
    }
    if (potassium >= 300) {
      score += 8;
      reasons.push(`Replenishes ${potassium} mg potassium after training.`);
    }
  } else if (profile.goal === 'weight') {
    if (n.calories <= 60 && n.fiberG >= 1.5) {
      score += 32;
      reasons.push(`Only ${n.calories} kcal with ${n.fiberG}g satiety-boosting fiber.`);
    } else if (n.proteinG >= 12 && n.glycemicIndex === 'Low') {
      score += 24;
      reasons.push(`High protein (${n.proteinG}g) and low glycemic load keep hunger steady.`);
    }
    if (n.sugarG > 11) {
      score -= 12;
      reasons.push(`Contains ${n.sugarG}g natural sugars — keep servings moderate.`);
    }
  } else if (profile.goal === 'immunity') {
    if (vitC >= 20) {
      score += 30;
      reasons.push(`Supplies ${vitC} mg Vitamin C for daily immune defense.`);
    }
    if (product.healthTags.some((t) => /curcumin|gingerol|polyphenol|lycopene/i.test(t))) {
      score += 24;
      reasons.push(`Contains bioactive plant phytonutrients (${product.healthTags[0]}).`);
    }
    if (n.fiberG >= 2.5) {
      score += 10;
      reasons.push(`Prebiotic fiber (${n.fiberG}g) nourishes gut-linked immunity.`);
    }
  } else if (profile.goal === 'iron_energy') {
    if (iron >= 2.0) {
      score += 32;
      reasons.push(`Provides ${iron} mg iron per serving to combat fatigue.`);
    }
    if (vitC >= 15) {
      score += 16;
      reasons.push(`${vitC} mg Vitamin C improves non-heme iron absorption.`);
    }
    if (n.vitamins.some((v) => /B6|B12|Folate|B1/i.test(v.name))) {
      score += 12;
      reasons.push(`Includes B-complex vitamins essential for steady red blood cell energy.`);
    }
  } else {
    if (n.glycemicIndex === 'Low') {
      score += 18;
      reasons.push(`Low glycemic index supports steady blood glucose throughout the day.`);
    }
    if (n.fiberG >= 2.0 || n.proteinG >= 6) {
      score += 16;
      reasons.push(`Balanced macro profile (${n.proteinG}g protein, ${n.fiberG}g fiber).`);
    }
    if (vitC >= 10 || calcium >= 80 || iron >= 1) {
      score += 14;
      reasons.push(`Contributes key daily vitamins and essential minerals naturally.`);
    }
  }

  if (profile.diet === 'low_gi' && n.glycemicIndex !== 'Low') {
    score -= 14;
    reasons.push(`Medium GI (${n.carbsG}g carbs) — pair with protein or healthy fat to blunt glucose spike.`);
  }
  if (profile.diet === 'plant_based' && product.category === 'Dairy & A2') {
    score -= 28;
    reasons.push(`Dairy product — note for strictly plant-based meal plans.`);
  }
  if (profile.diet === 'high_protein' && n.proteinG >= 8) {
    score += 12;
  }

  if (reasons.length === 0) {
    reasons.push(
      `Fresh farm-sourced ${product.category.toLowerCase()} with ${n.calories} kcal per ${n.servingSizeLabel}.`
    );
  }

  const matchLabel: PersonalizedHealthInsight['matchLabel'] =
    score >= 76 ? 'Strong Match' : score >= 58 ? 'Good Fit' : 'Moderate Fit';

  const remainingProtein = Math.max(0, profile.dailyTargets.proteinG - dailyTotals.proteinG);
  const remainingVitC = Math.max(0, profile.dailyTargets.vitaminCMg - dailyTotals.vitaminCMg);
  const remainingIron = Math.max(0, profile.dailyTargets.ironMg - dailyTotals.ironMg);

  let dailyGapContribution = `Covers ${percentOfTarget(n.calories, profile.dailyTargets.calories)}% of your daily energy budget.`;
  if (remainingProtein > 0 && n.proteinG >= 6) {
    const pctGap = Math.min(100, Math.round((n.proteinG / remainingProtein) * 100));
    dailyGapContribution = `Closes ${pctGap}% of your remaining ${round1(remainingProtein)}g daily protein target.`;
  } else if (remainingVitC > 0 && vitC >= 12) {
    const pctGap = Math.min(100, Math.round((vitC / remainingVitC) * 100));
    dailyGapContribution = `Closes ${pctGap}% of your remaining ${round1(remainingVitC)} mg Vitamin C target.`;
  } else if (remainingIron > 0 && iron >= 2) {
    const pctGap = Math.min(100, Math.round((iron / remainingIron) * 100));
    dailyGapContribution = `Supplies ${pctGap}% of your remaining ${round1(remainingIron)} mg daily iron gap.`;
  }

  const smartPairing =
    iron >= 2
      ? 'Pair with lemon juice or fresh tomatoes to multiply iron absorption.'
      : n.proteinG >= 12
        ? 'Combine with leafy greens or whole grains for a complete recovery meal.'
        : vitC >= 20
          ? 'Serve raw or lightly steamed to preserve heat-sensitive Vitamin C.'
          : 'Pair with A2 dairy, pulses, or almonds for balanced macronutrients.';

  const recommendedPortion =
    n.calories > 250
      ? `1 measured serving (${n.servingSizeLabel}) per meal.`
      : `1–2 generous servings (${n.servingSizeLabel} each) daily.`;

  const headline =
    matchLabel === 'Strong Match'
      ? `Well aligned with your ${goalLabel(profile.goal)} focus`
      : matchLabel === 'Good Fit'
        ? `Solid everyday staple for ${goalLabel(profile.goal)}`
        : `Enjoy in mindful portions for ${goalLabel(profile.goal)}`;

  return {
    matchLabel,
    headline,
    reasons: reasons.slice(0, 3),
    recommendedPortion,
    smartPairing,
    dailyGapContribution,
  };
}

function goalLabel(goal: UserHealthProfile['goal']): string {
  switch (goal) {
    case 'muscle':
      return 'Muscle & Strength';
    case 'weight':
      return 'Weight Management';
    case 'immunity':
      return 'Heart & Immunity';
    case 'iron_energy':
      return 'Iron & Energy';
    default:
      return 'Balanced Wellness';
  }
}

export interface EvaluatedAchievements {
  unlocked: AchievementDef[];
  locked: AchievementDef[];
  totalXp: number;
  level: number;
  levelTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  availableCoins: number;
}

export function evaluateAchievements(
  stats: UserProgressStats
): EvaluatedAchievements {
  const isUnlocked = (id: string): boolean => {
    switch (id) {
      case 'first-cart':
        return stats.cartAdditions >= 1;
      case 'nutrition-explorer':
        return stats.inspectedProductIds.length >= 3;
      case 'daily-logger':
        return stats.servingsLogged >= 2;
      case 'barcode-scout':
        return stats.scannedBarcodes.length >= 1;
      case 'farm-supporter':
        return stats.ordersCompleted >= 1;
      case 'veggie-rookie':
        return stats.bestVeggieScore >= 60;
      case 'combo-chef':
        return stats.bestVeggieCombo >= 3;
      case 'veggie-master':
        return stats.bestVeggieScore >= 180;
      default:
        return false;
    }
  };

  const unlocked: AchievementDef[] = [];
  const locked: AchievementDef[] = [];

  for (const def of ACHIEVEMENTS) {
    if (isUnlocked(def.id)) unlocked.push(def);
    else locked.push(def);
  }

  const achievementXp = unlocked.reduce((s, a) => s + a.xpReward, 0);
  const activityXp =
    stats.servingsLogged * 15 +
    stats.scannedBarcodes.length * 10 +
    Math.min(150, Math.floor(stats.totalVeggiesSliced / 2));
  const totalXp = achievementXp + activityXp;

  const xpPerLevel = 150;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const xpIntoLevel = totalXp % xpPerLevel;
  const titles = [
    'Seedling Shopper',
    'Fresh Sprout',
    'Smart Harvester',
    'Nutrition Sage',
    'Direct Farm Guardian',
    'Master Cultivator',
  ];
  const levelTitle = titles[Math.min(titles.length - 1, level - 1)];

  const earnedCoins =
    unlocked.reduce((s, a) => s + a.coinReward, 0) +
    Math.floor(stats.totalVeggiesSliced / 8) * 5;
  const availableCoins = Math.max(0, earnedCoins - stats.redeemedCoins);

  return {
    unlocked,
    locked,
    totalXp,
    level,
    levelTitle,
    xpIntoLevel,
    xpForNextLevel: xpPerLevel,
    availableCoins,
  };
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}
