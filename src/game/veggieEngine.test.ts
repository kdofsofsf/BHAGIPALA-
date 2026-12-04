import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyBladeSegment,
  createInitialGameState,
  segmentIntersectsCircle,
  startGameRun,
  stepVeggieGame,
  VEGGIE_SPECS,
} from './veggieEngine';

test('segmentIntersectsCircle detects direct hits and misses accurately', () => {
  assert.equal(segmentIntersectsCircle(0, 0, 100, 0, 50, 10, 20), true);
  assert.equal(segmentIntersectsCircle(0, 0, 100, 0, 50, 40, 20), false);
});

test('slicing 3 vegetables in one swipe awards 3x combo bonus and splits halves', () => {
  const state = createInitialGameState(800, 500, 0, 'classic');
  startGameRun(state, 'classic');

  const spec = VEGGIE_SPECS.tomato;
  for (let i = 0; i < 3; i++) {
    state.veggies.push({
      id: i + 1,
      kind: 'tomato',
      x: 200 + i * 70,
      y: 250,
      vx: 0,
      vy: -50,
      radius: spec.radius,
      rotation: 0,
      angularVel: 1,
      points: spec.points,
      isHazard: false,
      sliced: false,
      countedMiss: false,
      juiceColor: spec.juiceColor,
      outerColor: spec.outerColor,
      innerColor: spec.innerColor,
      age: 0.2,
    });
  }

  const events = applyBladeSegment(state, 120, 250, 420, 250, () => 0.5);
  assert.equal(events.length, 3);
  assert.equal(state.slicedCount, 3);
  assert.equal(state.maxCombo, 3);
  assert.equal(state.score, 60);
  assert.equal(state.halves.length, 6);
});

test('slicing a stone hazard ends the run immediately and freezes summary', () => {
  const state = createInitialGameState(800, 500, 0, 'classic');
  startGameRun(state, 'classic');
  state.score = 80;

  const spec = VEGGIE_SPECS.stone_hazard;
  state.veggies.push({
    id: 99,
    kind: 'stone_hazard',
    x: 300,
    y: 200,
    vx: 0,
    vy: 0,
    radius: spec.radius,
    rotation: 0,
    angularVel: 0,
    points: 0,
    isHazard: true,
    sliced: false,
    countedMiss: false,
    juiceColor: spec.juiceColor,
    outerColor: spec.outerColor,
    innerColor: spec.innerColor,
    age: 0.3,
  });

  const events = applyBladeSegment(state, 240, 200, 360, 200, () => 0.5);
  assert.equal(events.length, 1);
  assert.equal(events[0].isHazard, true);
  assert.equal(state.phase, 'gameover');
  assert.equal(state.summary.endReason, 'Hazard Sliced');
  assert.equal(state.summary.score, 80);
});

test('game survives opening seconds safely without input and decrements lives only when produce falls', () => {
  const state = createInitialGameState(800, 500, 0, 'classic');
  startGameRun(state, 'classic');

  for (let i = 0; i < 60; i++) {
    stepVeggieGame(state, 1 / 30, () => 0.5);
  }
  assert.equal(state.phase, 'playing');
  assert.equal(state.lives, 3);
});
