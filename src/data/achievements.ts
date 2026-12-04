import type { AchievementDef, UserHealthProfile } from '../types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-cart',
    title: 'First Harvest Basket',
    description: 'Add your first farm-fresh product to the shopping cart.',
    xpReward: 50,
    coinReward: 15,
    category: 'Shopping',
  },
  {
    id: 'nutrition-explorer',
    title: 'Macro & Vitamin Explorer',
    description: 'Inspect full nutritional profiles of 3 different products.',
    xpReward: 90,
    coinReward: 25,
    category: 'Nutrition',
  },
  {
    id: 'daily-logger',
    title: 'Mindful Intake Tracker',
    description: 'Log at least 2 servings into your daily nutritional tracker.',
    xpReward: 100,
    coinReward: 30,
    category: 'Nutrition',
  },
  {
    id: 'barcode-scout',
    title: 'In-Store Barcode Scout',
    description: 'Scan or look up a product using the in-store barcode scanner.',
    xpReward: 80,
    coinReward: 20,
    category: 'Scanner',
  },
  {
    id: 'farm-supporter',
    title: 'Direct Farm Champion',
    description: 'Complete a verified order supporting direct farm logistics.',
    xpReward: 160,
    coinReward: 50,
    category: 'Shopping',
  },
  {
    id: 'veggie-rookie',
    title: 'Kitchen Blade Apprentice',
    description: 'Score 60+ points in a round of Veggie Slash.',
    xpReward: 75,
    coinReward: 20,
    category: 'Arcade',
  },
  {
    id: 'combo-chef',
    title: '3x Harvest Combo Chef',
    description: 'Slice 3 or more vegetables in a single swipe in Veggie Slash.',
    xpReward: 120,
    coinReward: 35,
    category: 'Arcade',
  },
  {
    id: 'veggie-master',
    title: 'Master Produce Slicer',
    description: 'Reach a high score of 180+ points in Veggie Slash.',
    xpReward: 200,
    coinReward: 60,
    category: 'Arcade',
  },
];

export const DEFAULT_HEALTH_PROFILE: UserHealthProfile = {
  goal: 'balanced',
  diet: 'standard',
  dailyTargets: {
    calories: 2000,
    proteinG: 65,
    carbsG: 250,
    fiberG: 30,
    vitaminCMg: 90,
    ironMg: 18,
    calciumMg: 1000,
    potassiumMg: 3400,
  },
};

export const HEALTH_GOAL_PRESETS: Record<
  UserHealthProfile['goal'],
  {
    label: string;
    subtitle: string;
    targets: UserHealthProfile['dailyTargets'];
  }
> = {
  balanced: {
    label: 'Balanced Wellness',
    subtitle: 'Steady daily macros, fiber, and micronutrient coverage',
    targets: {
      calories: 2000,
      proteinG: 65,
      carbsG: 250,
      fiberG: 30,
      vitaminCMg: 90,
      ironMg: 18,
      calciumMg: 1000,
      potassiumMg: 3400,
    },
  },
  muscle: {
    label: 'Muscle & Strength',
    subtitle: 'Elevated protein, magnesium, and clean complex carbs',
    targets: {
      calories: 2450,
      proteinG: 115,
      carbsG: 290,
      fiberG: 34,
      vitaminCMg: 100,
      ironMg: 18,
      calciumMg: 1100,
      potassiumMg: 3800,
    },
  },
  weight: {
    label: 'Weight Management',
    subtitle: 'High satiety fiber & lean protein with low glycemic load',
    targets: {
      calories: 1650,
      proteinG: 80,
      carbsG: 165,
      fiberG: 35,
      vitaminCMg: 90,
      ironMg: 18,
      calciumMg: 1000,
      potassiumMg: 3400,
    },
  },
  immunity: {
    label: 'Heart & Immunity',
    subtitle: 'Vitamin C, polyphenols, curcumin, and potassium focus',
    targets: {
      calories: 1950,
      proteinG: 68,
      carbsG: 230,
      fiberG: 34,
      vitaminCMg: 140,
      ironMg: 18,
      calciumMg: 1000,
      potassiumMg: 3800,
    },
  },
  iron_energy: {
    label: 'Iron & Energy Boost',
    subtitle: 'Bioavailable iron paired with Vitamin C and B-vitamins',
    targets: {
      calories: 2100,
      proteinG: 75,
      carbsG: 260,
      fiberG: 32,
      vitaminCMg: 120,
      ironMg: 22,
      calciumMg: 1000,
      potassiumMg: 3500,
    },
  },
};
