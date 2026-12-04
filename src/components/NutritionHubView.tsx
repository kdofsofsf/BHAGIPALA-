import { Award, CheckCircle2, Coins, Lock, Plus, Trash2 } from 'lucide-react';
import { HEALTH_GOAL_PRESETS } from '../data/achievements';
import type {
  DietPreference,
  HealthGoal,
  IntakeLogEntry,
  Product,
  UserHealthProfile,
} from '../types';
import {
  type DailyNutritionTotals,
  type EvaluatedAchievements,
  getPersonalizedHealthInsight,
  percentOfTarget,
} from '../utils/nutrition';

interface NutritionHubViewProps {
  healthProfile: UserHealthProfile;
  onUpdateProfile: (next: UserHealthProfile) => void;
  intakeLog: IntakeLogEntry[];
  dailyTotals: DailyNutritionTotals;
  onRemoveLogEntry: (id: string) => void;
  onClearLog: () => void;
  onLogProduct: (product: Product, servings: number) => void;
  onSelectProduct: (product: Product) => void;
  products: Product[];
  achievements: EvaluatedAchievements;
}

const DIET_OPTIONS: Array<{ id: DietPreference; label: string }> = [
  { id: 'standard', label: 'Standard Whole Food' },
  { id: 'high_protein', label: 'High Protein' },
  { id: 'low_gi', label: 'Low GI / Diabetic-Friendly' },
  { id: 'plant_based', label: 'Plant-Based' },
];

export function NutritionHubView({
  healthProfile,
  onUpdateProfile,
  intakeLog,
  dailyTotals,
  onRemoveLogEntry,
  onClearLog,
  onLogProduct,
  onSelectProduct,
  products,
  achievements,
}: NutritionHubViewProps) {
  const handleGoalChange = (goal: HealthGoal) => {
    onUpdateProfile({
      ...healthProfile,
      goal,
      dailyTargets: HEALTH_GOAL_PRESETS[goal].targets,
    });
  };

  const handleDietChange = (diet: DietPreference) => {
    onUpdateProfile({
      ...healthProfile,
      diet,
    });
  };

  // Pick top 3 recommended products for current goal
  const recommendedProducts = [...products]
    .map((product) => ({
      product,
      insight: getPersonalizedHealthInsight(product, healthProfile, dailyTotals),
    }))
    .sort((a, b) => {
      const rank = { 'Strong Match': 3, 'Good Fit': 2, 'Moderate Fit': 1 };
      return rank[b.insight.matchLabel] - rank[a.insight.matchLabel];
    })
    .slice(0, 3);

  const macroTrackers = [
    {
      label: 'Calories',
      actual: dailyTotals.calories,
      target: healthProfile.dailyTargets.calories,
      unit: 'kcal',
      barColor: 'bg-[#16422A]',
    },
    {
      label: 'Protein',
      actual: dailyTotals.proteinG,
      target: healthProfile.dailyTargets.proteinG,
      unit: 'g',
      barColor: 'bg-[#16422A]',
    },
    {
      label: 'Carbohydrates',
      actual: dailyTotals.carbsG,
      target: healthProfile.dailyTargets.carbsG,
      unit: 'g',
      barColor: 'bg-[#276E47]',
    },
    {
      label: 'Dietary Fiber',
      actual: dailyTotals.fiberG,
      target: healthProfile.dailyTargets.fiberG,
      unit: 'g',
      barColor: 'bg-[#276E47]',
    },
  ];

  const microTrackers = [
    {
      label: 'Vitamin C',
      actual: dailyTotals.vitaminCMg,
      target: healthProfile.dailyTargets.vitaminCMg,
      unit: 'mg',
    },
    {
      label: 'Iron',
      actual: dailyTotals.ironMg,
      target: healthProfile.dailyTargets.ironMg,
      unit: 'mg',
    },
    {
      label: 'Calcium',
      actual: dailyTotals.calciumMg,
      target: healthProfile.dailyTargets.calciumMg,
      unit: 'mg',
    },
    {
      label: 'Potassium',
      actual: dailyTotals.potassiumMg,
      target: healthProfile.dailyTargets.potassiumMg,
      unit: 'mg',
    },
  ];

  const xpPct = Math.round(
    (achievements.xpIntoLevel / achievements.xpForNextLevel) * 100
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#DAE2D8] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#16422A]">
            Daily Nutritional Intake · Personalized Health Insights · Wellness Rewards
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141E17] text-balance">
            Your Nutrition &amp; Wellness Journey
          </h1>
          <p className="text-sm text-[#506055] leading-relaxed">
            Set your health goal to tailor product recommendations across the marketplace, log servings as you shop, and earn Fasal Coins redeemable at checkout.
          </p>
        </div>

        {/* Wellness Level & Coin Summary */}
        <div className="bg-white border border-[#DAE2D8] rounded-xl p-4 sm:min-w-[320px] space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#506055]">
                Level {achievements.level} · {achievements.levelTitle}
              </div>
              <div className="font-mono text-lg font-semibold tabular-nums text-[#141E17]">
                {achievements.totalXp} XP
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#506055]">Redeemable Balance</div>
              <div className="inline-flex items-center gap-1.5 font-mono text-lg font-semibold tabular-nums text-[#B45309]">
                <Coins className="w-4 h-4" aria-hidden="true" />
                {achievements.availableCoins} Coins
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <div className="h-2 rounded-full bg-[#EEF2EC] overflow-hidden">
              <div
                className="h-full bg-[#16422A] rounded-full transition-transform duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-[#506055] font-mono tabular-nums">
              <span>{achievements.xpIntoLevel} / {achievements.xpForNextLevel} XP to Level {achievements.level + 1}</span>
              <span>1 Coin = ₹1 off</span>
            </div>
          </div>
        </div>
      </div>

      {/* Personalization Controls */}
      <section aria-labelledby="goal-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 id="goal-heading" className="font-display text-xl font-semibold text-[#141E17]">
            Personalize Your Health Goal
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="diet-select" className="text-xs font-medium text-[#506055]">
              Dietary Preference
            </label>
            <select
              id="diet-select"
              value={healthProfile.diet}
              onChange={(e) => handleDietChange(e.target.value as DietPreference)}
              className="h-10 px-3 text-sm border border-[#DAE2D8] rounded-lg bg-white text-[#141E17]"
            >
              {DIET_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {(Object.keys(HEALTH_GOAL_PRESETS) as HealthGoal[]).map((goalKey) => {
            const preset = HEALTH_GOAL_PRESETS[goalKey];
            const isSelected = healthProfile.goal === goalKey;
            return (
              <button
                key={goalKey}
                type="button"
                onClick={() => handleGoalChange(goalKey)}
                aria-pressed={isSelected}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#16422A] text-white border-[#16422A]'
                    : 'bg-white text-[#141E17] border-[#DAE2D8] hover:border-[#16422A]'
                }`}
              >
                <div className="text-sm font-semibold">{preset.label}</div>
                <p
                  className={`mt-1 text-xs leading-snug ${
                    isSelected ? 'text-white/80' : 'text-[#506055]'
                  }`}
                >
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Nutritional Intake Trackers + Today's Food Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#DAE2D8] rounded-xl p-6 space-y-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141E17]">
              Today&apos;s Nutritional Intake
            </h2>
            <p className="text-xs text-[#506055] mt-0.5">
              Macronutrients, key vitamins, and essential minerals tracked against your{' '}
              {HEALTH_GOAL_PRESETS[healthProfile.goal].label} target.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {macroTrackers.map((item) => {
              const pct = percentOfTarget(item.actual, item.target);
              return (
                <div
                  key={item.label}
                  className="p-4 rounded-lg bg-[#F6F8F5] border border-[#DAE2D8] space-y-2"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-[#141E17]">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#506055]">
                      {pct}%
                    </span>
                  </div>
                  <div className="font-mono text-lg font-semibold tabular-nums text-[#141E17]">
                    {item.actual}
                    <span className="text-xs font-normal text-[#506055]">
                      {' '}
                      / {item.target} {item.unit}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#DAE2D8] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.barColor}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[#DAE2D8] space-y-3">
            <h3 className="text-sm font-semibold text-[#141E17]">
              Vitamins &amp; Minerals Coverage
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {microTrackers.map((item) => {
                const pct = percentOfTarget(item.actual, item.target);
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium text-[#141E17]">
                        {item.label}
                      </span>
                      <span className="font-mono tabular-nums text-[#506055]">
                        {item.actual} / {item.target} {item.unit} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EEF2EC] overflow-hidden">
                      <div
                        className="h-full bg-[#B45309] rounded-full"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Today's Logged Servings */}
        <div className="lg:col-span-5 bg-white border border-[#DAE2D8] rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#141E17]">
                Logged Today ({intakeLog.length})
              </h2>
              {intakeLog.length > 0 && (
                <button
                  type="button"
                  onClick={onClearLog}
                  className="text-xs font-medium text-[#506055] hover:text-[#B91C1C] cursor-pointer"
                >
                  Clear Log
                </button>
              )}
            </div>

            {intakeLog.length === 0 ? (
              <div className="py-8 px-4 text-center rounded-lg bg-[#F6F8F5] border border-[#DAE2D8] space-y-2">
                <p className="text-sm font-medium text-[#141E17]">
                  No servings logged yet today
                </p>
                <p className="text-xs text-[#506055]">
                  Click any product in the marketplace or pick a recommended staple below to log a serving.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#DAE2D8] max-h-64 overflow-y-auto">
                {intakeLog.map((entry) => (
                  <li
                    key={entry.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#141E17] truncate">
                        {entry.productName}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[#506055]">
                        {entry.servings}× · {entry.calories} kcal · {entry.proteinG}g P · {entry.carbsG}g C
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveLogEntry(entry.id)}
                      aria-label={`Remove ${entry.productName} from daily log`}
                      className="p-2 text-[#506055] hover:text-[#B91C1C] rounded-md hover:bg-[#F6F8F5] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Personalized Quick-Log Recommendations */}
          <div className="pt-4 border-t border-[#DAE2D8] space-y-3">
            <h3 className="text-sm font-semibold text-[#141E17]">
              Top Matches for {HEALTH_GOAL_PRESETS[healthProfile.goal].label}
            </h3>
            <div className="space-y-2">
              {recommendedProducts.map(({ product, insight }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F6F8F5] border border-[#DAE2D8]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="text-left min-w-0 cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#141E17] hover:text-[#16422A] truncate">
                      {product.name}
                    </div>
                    <div className="text-xs text-[#506055] truncate">
                      {insight.matchLabel} · {product.nutrition.proteinG}g protein · {product.nutrition.calories} kcal
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLogProduct(product, 1)}
                    aria-label={`Log 1 serving of ${product.name}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#16422A] bg-white border border-[#DAE2D8] rounded-md hover:border-[#16422A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Log 1×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Gamified Wellness Achievements Section */}
      <section aria-labelledby="achievements-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="achievements-heading"
              className="font-display text-2xl font-semibold text-[#141E17]"
            >
              Wellness &amp; Smart-Shopper Achievements
            </h2>
            <p className="text-xs text-[#506055] mt-0.5">
              {achievements.unlocked.length} of{' '}
              {achievements.unlocked.length + achievements.locked.length} milestones unlocked · Redeem earned Fasal Coins during checkout.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...achievements.unlocked, ...achievements.locked].map((item) => {
            const isUnlocked = achievements.unlocked.some((u) => u.id === item.id);
            return (
              <div
                key={item.id}
                className={`p-5 rounded-xl border space-y-2.5 ${
                  isUnlocked
                    ? 'bg-white border-[#16422A]/40'
                    : 'bg-[#F6F8F5] border-[#DAE2D8] opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#506055]">
                    {item.category}
                  </span>
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16422A]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#506055]">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      Locked
                    </span>
                  )}
                </div>
                <div className="flex items-start gap-2">
                  <Award
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      isUnlocked ? 'text-[#B45309]' : 'text-[#506055]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-[#141E17]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#506055] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#DAE2D8] flex items-center justify-between text-xs font-mono tabular-nums text-[#506055]">
                  <span>+{item.xpReward} XP</span>
                  <span className="text-[#B45309] font-semibold">
                    +{item.coinReward} Coins
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
