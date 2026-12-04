import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTS } from '../data/products';
import { DEFAULT_HEALTH_PROFILE, HEALTH_GOAL_PRESETS } from '../data/achievements';
import {
  aggregateDailyIntake,
  createIntakeEntry,
  evaluateAchievements,
  getPersonalizedHealthInsight,
} from './nutrition';

test('aggregateDailyIntake sums macros and micronutrients across logged servings', () => {
  const spinach = INITIAL_PRODUCTS[1];
  const moong = INITIAL_PRODUCTS[8];

  const entries = [
    createIntakeEntry(spinach, 2, 'e1'),
    createIntakeEntry(moong, 1, 'e2'),
  ];
  const totals = aggregateDailyIntake(entries);

  assert.equal(totals.calories, 23 * 2 + 347);
  assert.equal(totals.proteinG, 29.7);
  assert.equal(totals.ironMg, 12.1);
});

test('getPersonalizedHealthInsight scores high-protein items strongly for muscle goal', () => {
  const moong = INITIAL_PRODUCTS[8];
  const muscleProfile = {
    ...DEFAULT_HEALTH_PROFILE,
    goal: 'muscle' as const,
    dailyTargets: HEALTH_GOAL_PRESETS.muscle.targets,
  };
  const emptyTotals = aggregateDailyIntake([]);
  const insight = getPersonalizedHealthInsight(moong, muscleProfile, emptyTotals);

  assert.equal(insight.matchLabel, 'Strong Match');
  assert.ok(insight.reasons.some((r) => r.includes('protein')));
  assert.ok(insight.dailyGapContribution.includes('protein'));
});

test('evaluateAchievements unlocks milestones and computes XP & Fasal Coins', () => {
  const result = evaluateAchievements({
    inspectedProductIds: ['a', 'b', 'c'],
    scannedBarcodes: ['8906124001014'],
    cartAdditions: 2,
    ordersCompleted: 1,
    servingsLogged: 3,
    bestVeggieScore: 210,
    bestVeggieCombo: 4,
    totalVeggiesSliced: 24,
    redeemedCoins: 20,
  });

  assert.equal(result.unlocked.length, 8);
  assert.equal(result.locked.length, 0);
  assert.ok(result.totalXp > 800);
  assert.ok(result.level >= 5);
  assert.ok(result.availableCoins > 200);
});
