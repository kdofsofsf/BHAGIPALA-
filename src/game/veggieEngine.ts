export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';
export type GameMode = 'classic' | 'zen';

export type VeggieKind =
  | 'tomato'
  | 'carrot'
  | 'broccoli'
  | 'eggplant'
  | 'pepper'
  | 'onion'
  | 'golden_pumpkin'
  | 'stone_hazard';

export interface ThrownVeggie {
  id: number;
  kind: VeggieKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  angularVel: number;
  points: number;
  isHazard: boolean;
  sliced: boolean;
  countedMiss: boolean;
  juiceColor: string;
  outerColor: string;
  innerColor: string;
  age: number;
}

export interface SlicedHalf {
  kind: VeggieKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  angularVel: number;
  side: -1 | 1;
  outerColor: string;
  innerColor: string;
  alpha: number;
}

export interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface BladePoint {
  x: number;
  y: number;
  age: number;
}

export interface SliceEvent {
  veggieKind: VeggieKind;
  isHazard: boolean;
  pointsAwarded: number;
  comboCount: number;
  x: number;
  y: number;
}

export interface VeggieGameState {
  phase: GamePhase;
  mode: GameMode;
  width: number;
  height: number;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  timeRemaining: number;
  elapsed: number;
  wave: number;
  spawnTimer: number;
  hitstopTimer: number;
  trauma: number;
  flashAlpha: number;
  slicedCount: number;
  maxCombo: number;
  swipeComboCount: number;
  swipeComboTimer: number;
  swipeLastX: number;
  swipeLastY: number;
  nextEntityId: number;
  veggies: ThrownVeggie[];
  halves: SlicedHalf[];
  particles: PooledParticle[];
  particleCursor: number;
  callouts: FloatingCallout[];
  blade: BladePoint[];
  summary: {
    score: number;
    bestScore: number;
    slicedCount: number;
    maxCombo: number;
    waveReached: number;
    endReason: 'Lives Depleted' | 'Hazard Sliced' | 'Time Up' | '';
  };
}

export const PARTICLE_POOL_SIZE = 180;
export const GRAVITY = 560;

export const VEGGIE_SPECS: Record<
  VeggieKind,
  {
    radius: number;
    points: number;
    isHazard: boolean;
    outerColor: string;
    innerColor: string;
    juiceColor: string;
  }
> = {
  tomato: {
    radius: 28,
    points: 10,
    isHazard: false,
    outerColor: '#DC2626',
    innerColor: '#FCA5A5',
    juiceColor: '#EF4444',
  },
  carrot: {
    radius: 26,
    points: 15,
    isHazard: false,
    outerColor: '#EA580C',
    innerColor: '#FDBA74',
    juiceColor: '#F97316',
  },
  broccoli: {
    radius: 30,
    points: 15,
    isHazard: false,
    outerColor: '#15803D',
    innerColor: '#86EFAC',
    juiceColor: '#22C55E',
  },
  eggplant: {
    radius: 29,
    points: 15,
    isHazard: false,
    outerColor: '#6D28D9',
    innerColor: '#E9D5FF',
    juiceColor: '#7C3AED',
  },
  pepper: {
    radius: 27,
    points: 20,
    isHazard: false,
    outerColor: '#CA8A04',
    innerColor: '#FEF08A',
    juiceColor: '#EAB308',
  },
  onion: {
    radius: 26,
    points: 10,
    isHazard: false,
    outerColor: '#9D174D',
    innerColor: '#FCE7F3',
    juiceColor: '#DB2777',
  },
  golden_pumpkin: {
    radius: 34,
    points: 40,
    isHazard: false,
    outerColor: '#D97706',
    innerColor: '#FEF3C7',
    juiceColor: '#F59E0B',
  },
  stone_hazard: {
    radius: 28,
    points: 0,
    isHazard: true,
    outerColor: '#27272A',
    innerColor: '#EF4444',
    juiceColor: '#F97316',
  },
};

export function createParticlePool(): PooledParticle[] {
  return Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 4,
    color: '#EF4444',
    life: 0,
    maxLife: 0.5,
  }));
}

export function createInitialGameState(
  width: number,
  height: number,
  bestScore = 0,
  mode: GameMode = 'classic'
): VeggieGameState {
  return {
    phase: 'title',
    mode,
    width: Math.max(300, width),
    height: Math.max(260, height),
    score: 0,
    bestScore,
    lives: 3,
    maxLives: 3,
    timeRemaining: 60,
    elapsed: 0,
    wave: 1,
    spawnTimer: 0.65,
    hitstopTimer: 0,
    trauma: 0,
    flashAlpha: 0,
    slicedCount: 0,
    maxCombo: 0,
    swipeComboCount: 0,
    swipeComboTimer: 0,
    swipeLastX: 0,
    swipeLastY: 0,
    nextEntityId: 1,
    veggies: [],
    halves: [],
    particles: createParticlePool(),
    particleCursor: 0,
    callouts: [],
    blade: [],
    summary: {
      score: 0,
      bestScore,
      slicedCount: 0,
      maxCombo: 0,
      waveReached: 1,
      endReason: '',
    },
  };
}

export function startGameRun(
  state: VeggieGameState,
  mode: GameMode = state.mode
): VeggieGameState {
  state.phase = 'playing';
  state.mode = mode;
  state.score = 0;
  state.lives = 3;
  state.timeRemaining = 60;
  state.elapsed = 0;
  state.wave = 1;
  state.spawnTimer = 0.45;
  state.hitstopTimer = 0;
  state.trauma = 0;
  state.flashAlpha = 0;
  state.slicedCount = 0;
  state.maxCombo = 0;
  state.swipeComboCount = 0;
  state.swipeComboTimer = 0;
  state.veggies = [];
  state.halves = [];
  state.callouts = [];
  state.blade = [];
  for (let i = 0; i < state.particles.length; i++) {
    state.particles[i].active = false;
  }
  return state;
}

export function segmentIntersectsCircle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  radius: number
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 0.0001) {
    const distSq = (cx - x1) * (cx - x1) + (cy - y1) * (cy - y1);
    return distSq <= radius * radius;
  }
  let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;
  const distSq = (cx - closestX) * (cx - closestX) + (cy - closestY) * (cy - closestY);
  return distSq <= radius * radius;
}

export function spawnJuiceBurst(
  state: VeggieGameState,
  x: number,
  y: number,
  color: string,
  count: number,
  rng: () => number = Math.random
): void {
  for (let i = 0; i < count; i++) {
    const p = state.particles[state.particleCursor];
    state.particleCursor = (state.particleCursor + 1) % PARTICLE_POOL_SIZE;
    const angle = rng() * Math.PI * 2;
    const speed = 75 + rng() * 240;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed - 60;
    p.size = 3 + rng() * 5.5;
    p.color = color;
    p.maxLife = 0.38 + rng() * 0.34;
    p.life = p.maxLife;
  }
}

export function spawnVeggieWave(
  state: VeggieGameState,
  rng: () => number = Math.random
): void {
  const waveDifficulty = Math.min(6, 1 + Math.floor(state.elapsed / 12));
  state.wave = waveDifficulty;

  const baseCount = state.elapsed < 6 ? 2 : Math.min(5, 2 + Math.floor(waveDifficulty / 2));
  const count = baseCount + (rng() > 0.6 ? 1 : 0);

  const regularKinds: VeggieKind[] = [
    'tomato',
    'carrot',
    'broccoli',
    'eggplant',
    'pepper',
    'onion',
  ];

  const allowHazard = state.mode === 'classic' && state.elapsed >= 5;
  let hazardsInWave = 0;

  for (let i = 0; i < count; i++) {
    let kind: VeggieKind =
      regularKinds[Math.floor(rng() * regularKinds.length)];

    const roll = rng();
    if (allowHazard && hazardsInWave === 0 && roll < Math.min(0.24, 0.1 + waveDifficulty * 0.025)) {
      kind = 'stone_hazard';
      hazardsInWave++;
    } else if (roll > 0.91 && state.elapsed > 4) {
      kind = 'golden_pumpkin';
    }

    const spec = VEGGIE_SPECS[kind];
    const margin = Math.max(54, state.width * 0.12);
    const spawnX = margin + rng() * Math.max(40, state.width - margin * 2);
    const spawnY = state.height + spec.radius + 10;

    const targetX = state.width * (0.28 + rng() * 0.44);
    const peakHeight = state.height * (0.58 + rng() * 0.24);
    const launchVy = -Math.sqrt(2 * GRAVITY * Math.max(180, peakHeight));
    const timeToPeak = Math.abs(launchVy) / GRAVITY;
    const launchVx = (targetX - spawnX) / Math.max(0.55, timeToPeak * 1.15);

    state.veggies.push({
      id: state.nextEntityId++,
      kind,
      x: spawnX,
      y: spawnY,
      vx: launchVx,
      vy: launchVy,
      radius: spec.radius,
      rotation: rng() * Math.PI * 2,
      angularVel: (rng() - 0.5) * 4.2,
      points: spec.points,
      isHazard: spec.isHazard,
      sliced: false,
      countedMiss: false,
      juiceColor: spec.juiceColor,
      outerColor: spec.outerColor,
      innerColor: spec.innerColor,
      age: 0,
    });
  }
}

function finalizeGameOver(
  state: VeggieGameState,
  reason: VeggieGameState['summary']['endReason']
): void {
  state.phase = 'gameover';
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
  }
  state.summary = {
    score: state.score,
    bestScore: state.bestScore,
    slicedCount: state.slicedCount,
    maxCombo: state.maxCombo,
    waveReached: state.wave,
    endReason: reason,
  };
}

export function applyBladeSegment(
  state: VeggieGameState,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rng: () => number = Math.random
): SliceEvent[] {
  if (state.phase !== 'playing') return [];

  const events: SliceEvent[] = [];
  const sliceAngle = Math.atan2(y2 - y1, x2 - x1);

  for (const v of state.veggies) {
    if (v.sliced) continue;
    if (!segmentIntersectsCircle(x1, y1, x2, y2, v.x, v.y, v.radius + 8)) {
      continue;
    }

    v.sliced = true;

    if (v.isHazard) {
      state.trauma = 0.95;
      state.flashAlpha = 0.72;
      state.hitstopTimer = 0.06;
      spawnJuiceBurst(state, v.x, v.y, '#EF4444', 24, rng);
      spawnJuiceBurst(state, v.x, v.y, '#F59E0B', 14, rng);
      state.callouts.push({
        x: v.x,
        y: v.y,
        text: 'SPOILED STONE!',
        color: '#EF4444',
        life: 0.9,
        maxLife: 0.9,
      });
      events.push({
        veggieKind: v.kind,
        isHazard: true,
        pointsAwarded: 0,
        comboCount: 0,
        x: v.x,
        y: v.y,
      });
      finalizeGameOver(state, 'Hazard Sliced');
      return events;
    }

    state.slicedCount += 1;
    state.score += v.points;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
    }

    state.swipeComboCount += 1;
    state.swipeComboTimer = 0.19;
    state.swipeLastX = v.x;
    state.swipeLastY = v.y;

    let awarded = v.points;
    if (state.swipeComboCount >= 3) {
      const comboBonus = state.swipeComboCount * 10;
      state.score += comboBonus;
      awarded += comboBonus;
      if (state.score > state.bestScore) state.bestScore = state.score;
      state.maxCombo = Math.max(state.maxCombo, state.swipeComboCount);
      state.hitstopTimer = 0.045;
      state.trauma = Math.min(1, state.trauma + 0.35);
      state.callouts.push({
        x: v.x,
        y: Math.max(46, v.y - 26),
        text: `${state.swipeComboCount}x COMBO!`,
        subtext: `+${comboBonus}`,
        color: '#F59E0B',
        life: 0.95,
        maxLife: 0.95,
      });
    } else {
      state.maxCombo = Math.max(state.maxCombo, state.swipeComboCount);
      state.callouts.push({
        x: v.x,
        y: v.y - 12,
        text: v.kind === 'golden_pumpkin' ? `+${v.points} GOLDEN!` : `+${v.points}`,
        color: v.kind === 'golden_pumpkin' ? '#F59E0B' : '#FFFFFF',
        life: 0.65,
        maxLife: 0.65,
      });
    }

    const perpX = Math.cos(sliceAngle + Math.PI / 2);
    const perpY = Math.sin(sliceAngle + Math.PI / 2);
    const splitSpeed = 115;

    for (const side of [-1, 1] as const) {
      state.halves.push({
        kind: v.kind,
        x: v.x + perpX * side * 6,
        y: v.y + perpY * side * 6,
        vx: v.vx + perpX * side * splitSpeed,
        vy: Math.min(v.vy - 45, -70) + perpY * side * 35,
        radius: v.radius,
        rotation: sliceAngle,
        angularVel: side * (3.2 + rng() * 2.4),
        side,
        outerColor: v.outerColor,
        innerColor: v.innerColor,
        alpha: 1,
      });
    }

    spawnJuiceBurst(
      state,
      v.x,
      v.y,
      v.juiceColor,
      v.kind === 'golden_pumpkin' ? 22 : 14,
      rng
    );

    events.push({
      veggieKind: v.kind,
      isHazard: false,
      pointsAwarded: awarded,
      comboCount: state.swipeComboCount,
      x: v.x,
      y: v.y,
    });
  }

  return events;
}

export function stepVeggieGame(
  state: VeggieGameState,
  rawDt: number,
  rng: () => number = Math.random
): { missedLifeLost: boolean } {
  const dt = Math.min(0.05, Math.max(0, rawDt));
  let missedLifeLost = false;

  state.trauma = Math.max(0, state.trauma - dt * 1.9);
  state.flashAlpha = Math.max(0, state.flashAlpha - dt * 2.4);

  for (let i = state.blade.length - 1; i >= 0; i--) {
    state.blade[i].age += dt;
    if (state.blade[i].age > 0.16) {
      state.blade.splice(i, 1);
    }
  }

  if (state.phase !== 'playing') {
    return { missedLifeLost };
  }

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return { missedLifeLost };
  }

  state.elapsed += dt;

  if (state.swipeComboTimer > 0) {
    state.swipeComboTimer -= dt;
    if (state.swipeComboTimer <= 0) {
      state.swipeComboCount = 0;
    }
  }

  if (state.mode === 'zen') {
    state.timeRemaining = Math.max(0, state.timeRemaining - dt);
    if (state.timeRemaining <= 0) {
      finalizeGameOver(state, 'Time Up');
      return { missedLifeLost };
    }
  }

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnVeggieWave(state, rng);
    const interval = Math.max(1.05, 2.25 - state.elapsed * 0.018);
    state.spawnTimer = interval;
  }

  for (let i = state.veggies.length - 1; i >= 0; i--) {
    const v = state.veggies[i];
    if (v.sliced) {
      state.veggies.splice(i, 1);
      continue;
    }
    v.age += dt;
    v.x += v.vx * dt;
    v.y += v.vy * dt;
    v.vy += GRAVITY * dt;
    v.rotation += v.angularVel * dt;

    if (v.vy > 0 && v.y > state.height + v.radius + 45) {
      if (!v.isHazard && !v.countedMiss && state.mode === 'classic') {
        v.countedMiss = true;
        state.lives = Math.max(0, state.lives - 1);
        state.trauma = Math.min(1, state.trauma + 0.45);
        missedLifeLost = true;
        state.callouts.push({
          x: Math.max(55, Math.min(state.width - 55, v.x)),
          y: state.height - 34,
          text: 'MISSED!',
          color: '#FCA5A5',
          life: 0.75,
          maxLife: 0.75,
        });
        if (state.lives <= 0) {
          state.veggies.splice(i, 1);
          finalizeGameOver(state, 'Lives Depleted');
          return { missedLifeLost };
        }
      }
      state.veggies.splice(i, 1);
    }
  }

  for (let i = state.halves.length - 1; i >= 0; i--) {
    const h = state.halves[i];
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.vy += GRAVITY * 1.05 * dt;
    h.rotation += h.angularVel * dt;
    h.alpha = Math.max(0, h.alpha - dt * 0.55);
    if (h.y > state.height + 90 || h.alpha <= 0) {
      state.halves.splice(i, 1);
    }
  }

  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    const p = state.particles[i];
    if (!p.active) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += GRAVITY * 0.75 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
    }
  }

  for (let i = state.callouts.length - 1; i >= 0; i--) {
    const c = state.callouts[i];
    c.y -= 36 * dt;
    c.life -= dt;
    if (c.life <= 0) {
      state.callouts.splice(i, 1);
    }
  }

  return { missedLifeLost };
}
