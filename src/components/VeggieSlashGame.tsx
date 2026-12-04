import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { soundFx } from '../game/soundFx';
import {
  applyBladeSegment,
  createInitialGameState,
  type GameMode,
  type GamePhase,
  PARTICLE_POOL_SIZE,
  type SlicedHalf,
  startGameRun,
  stepVeggieGame,
  type ThrownVeggie,
  type VeggieGameState,
} from '../game/veggieEngine';

interface VeggieSlashGameProps {
  variant: 'dock' | 'full';
  bestScore: number;
  autoStart?: boolean;
  onExpandToFull?: () => void;
  onRunFinished: (result: {
    score: number;
    maxCombo: number;
    slicedCount: number;
  }) => void;
}

interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  timeRemaining: number;
  wave: number;
  summary: VeggieGameState['summary'];
}

function drawVegetable(
  ctx: CanvasRenderingContext2D,
  v: ThrownVeggie,
  elapsed: number
) {
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.rotate(v.rotation);

  const r = v.radius;

  if (v.isHazard) {
    // Spiky dark stone hazard with glowing ember fuse telegraph
    ctx.fillStyle = '#18181B';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const spikes = 10;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes;
      const rad = i % 2 === 0 ? r * 1.04 : r * 0.78;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red warning X inside
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(8, 8);
    ctx.moveTo(8, -8);
    ctx.lineTo(-8, 8);
    ctx.stroke();

    // Pulsing spark tip
    const pulse = 5 + Math.sin(elapsed * 22) * 2.5;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -r - 4, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Soft outer rim for crisp legibility against dark wood board
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;

  if (v.kind === 'carrot') {
    // Tapered orange carrot body + green leaves
    ctx.fillStyle = v.outerColor;
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, -r * 0.9);
    ctx.quadraticCurveTo(0, -r * 1.15, r * 0.65, -r * 0.9);
    ctx.lineTo(0, r * 1.25);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.3);
    ctx.lineTo(r * 0.25, -r * 0.3);
    ctx.moveTo(-r * 0.2, r * 0.2);
    ctx.lineTo(r * 0.15, r * 0.2);
    ctx.stroke();
    // Leaf plumes
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.95);
    ctx.lineTo(-10, -r * 1.45);
    ctx.moveTo(0, -r * 0.95);
    ctx.lineTo(0, -r * 1.55);
    ctx.moveTo(0, -r * 0.95);
    ctx.lineTo(10, -r * 1.42);
    ctx.stroke();
  } else if (v.kind === 'broccoli') {
    // Stalk + layered green florets
    ctx.fillStyle = '#65A30D';
    ctx.fillRect(-r * 0.28, r * 0.1, r * 0.56, r * 0.85);
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(-r * 0.45, -r * 0.1, r * 0.55, 0, Math.PI * 2);
    ctx.arc(r * 0.45, -r * 0.1, r * 0.55, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.42, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.48, r * 0.22, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.25, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.kind === 'eggplant') {
    ctx.fillStyle = v.outerColor;
    ctx.beginPath();
    ctx.ellipse(0, 4, r * 0.72, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#C4B5FD';
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -4, r * 0.18, r * 0.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Green cap
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.7);
    ctx.quadraticCurveTo(0, -r * 1.15, r * 0.45, -r * 0.7);
    ctx.lineTo(0, -r * 0.52);
    ctx.closePath();
    ctx.fill();
  } else if (v.kind === 'golden_pumpkin') {
    // Golden bonus pumpkin with bright halo
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r + 5 + Math.sin(elapsed * 10) * 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, 0, r * 0.58, r * 0.85, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.35, 0, r * 0.58, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.54, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#15803D';
    ctx.fillRect(-4, -r * 1.15, 8, 12);
  } else {
    // Tomato, Pepper, Onion circular farm produce with highlight & stem
    ctx.fillStyle = v.outerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Gloss highlight
    ctx.fillStyle = v.innerColor;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.32, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Green calyx stem
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.82);
    ctx.lineTo(-10, -r * 1.08);
    ctx.lineTo(0, -r * 0.96);
    ctx.lineTo(10, -r * 1.08);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawSlicedHalf(ctx: CanvasRenderingContext2D, h: SlicedHalf) {
  ctx.save();
  ctx.globalAlpha = h.alpha;
  ctx.translate(h.x, h.y);
  ctx.rotate(h.rotation);

  const startAng = h.side === -1 ? Math.PI : 0;
  const endAng = h.side === -1 ? Math.PI * 2 : Math.PI;

  // Outer rind half
  ctx.fillStyle = h.outerColor;
  ctx.beginPath();
  ctx.arc(0, 0, h.radius, startAng, endAng);
  ctx.closePath();
  ctx.fill();

  // Inner juicy cross-section flesh
  ctx.fillStyle = h.innerColor;
  ctx.beginPath();
  ctx.arc(0, 0, h.radius * 0.74, startAng, endAng);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function VeggieSlashGame({
  variant,
  bestScore,
  autoStart = false,
  onExpandToFull,
  onRunFinished,
}: VeggieSlashGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<VeggieGameState>(
    createInitialGameState(
      variant === 'full' ? 960 : 380,
      variant === 'full' ? 520 : 340,
      bestScore,
      'classic'
    )
  );
  const onRunFinishedRef = useRef(onRunFinished);
  onRunFinishedRef.current = onRunFinished;

  const isPointerDownRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const reportedRunRef = useRef(false);

  const [muted, setMuted] = useState(soundFx.muted);
  const [hud, setHud] = useState<HudSnapshot>(() => {
    const s = stateRef.current;
    return {
      phase: s.phase,
      mode: s.mode,
      score: s.score,
      bestScore: Math.max(s.bestScore, bestScore),
      lives: s.lives,
      maxLives: s.maxLives,
      timeRemaining: Math.ceil(s.timeRemaining),
      wave: s.wave,
      summary: { ...s.summary },
    };
  });

  const syncHudFromState = useCallback(() => {
    const s = stateRef.current;
    setHud((prev) => {
      const nextTime = Math.ceil(s.timeRemaining);
      if (
        prev.phase === s.phase &&
        prev.mode === s.mode &&
        prev.score === s.score &&
        prev.bestScore === s.bestScore &&
        prev.lives === s.lives &&
        prev.timeRemaining === nextTime &&
        prev.wave === s.wave
      ) {
        return prev;
      }
      return {
        phase: s.phase,
        mode: s.mode,
        score: s.score,
        bestScore: s.bestScore,
        lives: s.lives,
        maxLives: s.maxLives,
        timeRemaining: nextTime,
        wave: s.wave,
        summary: { ...s.summary },
      };
    });
  }, []);

  // Keep bestScore synced from parent persistence
  useEffect(() => {
    if (bestScore > stateRef.current.bestScore) {
      stateRef.current.bestScore = bestScore;
      syncHudFromState();
    }
  }, [bestScore, syncHudFromState]);

  // Mirror state to document.body.dataset.state when in full arcade mode
  useEffect(() => {
    if (variant === 'full') {
      document.body.dataset.state = hud.phase;
    }
    return () => {
      if (variant === 'full') {
        delete document.body.dataset.state;
      }
    };
  }, [hud.phase, variant]);

  const handleStart = useCallback(
    (mode?: GameMode) => {
      const s = stateRef.current;
      reportedRunRef.current = false;
      isPointerDownRef.current = false;
      lastPointerRef.current = null;
      startGameRun(s, mode ?? s.mode);
      if (variant === 'full') {
        document.body.dataset.state = 'playing';
      }
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      syncHudFromState();
    },
    [syncHudFromState, variant]
  );

  const handleTogglePause = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'playing') {
      s.phase = 'paused';
      isPointerDownRef.current = false;
      lastPointerRef.current = null;
      syncHudFromState();
    } else if (s.phase === 'paused') {
      s.phase = 'playing';
      syncHudFromState();
    }
  }, [syncHudFromState]);

  const handleToggleMute = useCallback(() => {
    soundFx.muted = !soundFx.muted;
    setMuted(soundFx.muted);
  }, []);

  const handleSelectMode = useCallback(
    (mode: GameMode) => {
      stateRef.current.mode = mode;
      syncHudFromState();
    },
    [syncHudFromState]
  );

  // Honor ?autostart=1
  useEffect(() => {
    if (autoStart && stateRef.current.phase === 'title') {
      handleStart();
    }
  }, [autoStart, handleStart]);

  // Keyboard shortcuts (Enter/Space on title, P/Escape pause, R restart, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      const s = stateRef.current;
      if (variant === 'full' && s.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStart();
        return;
      }
      if (e.key === 'p' || e.key === 'P' || (e.key === 'Escape' && s.phase === 'playing')) {
        if (s.phase === 'playing' || s.phase === 'paused') {
          e.preventDefault();
          handleTogglePause();
        }
      } else if ((e.key === 'r' || e.key === 'R') && (s.phase === 'playing' || s.phase === 'paused' || s.phase === 'gameover')) {
        e.preventDefault();
        handleStart();
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      }
    };

    const clearPointer = () => {
      isPointerDownRef.current = false;
      lastPointerRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', clearPointer);
    document.addEventListener('visibilitychange', clearPointer);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', clearPointer);
      document.removeEventListener('visibilitychange', clearPointer);
    };
  }, [handleStart, handleToggleMute, handleTogglePause, variant]);

  // ResizeObserver & 60Hz Canvas2D loop mounted once
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      stateRef.current.width = rect.width;
      stateRef.current.height = rect.height;
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const drawWoodBoard = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#2C2118');
      grad.addColorStop(0.5, '#3A2B1F');
      grad.addColorStop(1, '#241A13');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle cutting-board plank seams
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.05)';
      ctx.lineWidth = 1;
      const plankStep = 56;
      for (let y = plankStep; y < h; y += plankStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Soft warm vignette border
      const rad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.2,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      rad.addColorStop(0, 'rgba(0,0,0,0)');
      rad.addColorStop(1, 'rgba(10, 7, 4, 0.52)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    };

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;

      const s = stateRef.current;
      const prevPhase = s.phase;
      const { missedLifeLost } = stepVeggieGame(s, rawDt);

      if (missedLifeLost) {
        soundFx.playMiss();
      }

      if (prevPhase === 'playing' && s.phase === 'gameover' && !reportedRunRef.current) {
        reportedRunRef.current = true;
        onRunFinishedRef.current({
          score: s.summary.score,
          maxCombo: s.summary.maxCombo,
          slicedCount: s.summary.slicedCount,
        });
      }

      syncHudFromState();

      // Render Canvas2D frame
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = canvas.width / Math.max(1, s.width);
        ctx.save();
        ctx.scale(dpr, dpr);

        // Trauma-squared camera shake
        if (s.trauma > 0.01) {
          const shake = s.trauma * s.trauma * 12;
          ctx.translate(
            (Math.random() - 0.5) * shake,
            (Math.random() - 0.5) * shake
          );
        }

        drawWoodBoard(ctx, s.width, s.height);

        // Sliced halves
        for (let i = 0; i < s.halves.length; i++) {
          drawSlicedHalf(ctx, s.halves[i]);
        }

        // Active thrown vegetables
        for (let i = 0; i < s.veggies.length; i++) {
          drawVegetable(ctx, s.veggies[i], s.elapsed);
        }

        // Pooled juice splash droplets
        for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
          const p = s.particles[i];
          if (!p.active) continue;
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Tapering glowing katana blade trail
        if (s.blade.length > 1) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 1; i < s.blade.length; i++) {
            const p0 = s.blade[i - 1];
            const p1 = s.blade[i];
            const lifeRatio = Math.max(0, 1 - p1.age / 0.16);
            ctx.strokeStyle = `rgba(255, 252, 235, ${lifeRatio * 0.95})`;
            ctx.lineWidth = Math.max(1.5, lifeRatio * 10);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        // Floating score & combo callouts
        ctx.textAlign = 'center';
        for (let i = 0; i < s.callouts.length; i++) {
          const c = s.callouts[i];
          const alpha = Math.min(1, (c.life / c.maxLife) * 1.4);
          ctx.globalAlpha = alpha;
          ctx.font = '700 20px "IBM Plex Mono", monospace';
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(20, 14, 10, 0.85)';
          ctx.strokeText(c.text, c.x, c.y);
          ctx.fillStyle = c.color;
          ctx.fillText(c.text, c.x, c.y);
          if (c.subtext) {
            ctx.font = '600 13px "IBM Plex Mono", monospace';
            ctx.strokeText(c.subtext, c.x, c.y + 18);
            ctx.fillStyle = '#FEF3C7';
            ctx.fillText(c.subtext, c.x, c.y + 18);
          }
        }
        ctx.globalAlpha = 1;

        // Impact flash
        if (s.flashAlpha > 0.01) {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.flashAlpha * 0.45})`;
          ctx.fillRect(0, 0, s.width, s.height);
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [syncHudFromState]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const processSwipePoint = (x: number, y: number) => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;

    s.blade.push({ x, y, age: 0 });
    if (s.blade.length > 26) s.blade.shift();

    const prev = lastPointerRef.current;
    if (prev) {
      const distSq = (x - prev.x) * (x - prev.x) + (y - prev.y) * (y - prev.y);
      if (distSq > 4) {
        const events = applyBladeSegment(s, prev.x, prev.y, x, y);
        for (const ev of events) {
          if (ev.isHazard) {
            soundFx.playHazard();
          } else if (ev.comboCount >= 3) {
            soundFx.playCombo();
          } else {
            soundFx.playSlice(ev.comboCount);
          }
        }
        if (events.length > 0) {
          syncHudFromState();
        }
      }
    }
    lastPointerRef.current = { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.phase !== 'playing') return;
    isPointerDownRef.current = true;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    lastPointerRef.current = pt;
    stateRef.current.blade.push({ x: pt.x, y: pt.y, age: 0 });
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.phase !== 'playing') return;
    // Allow both drag-to-slice and rapid mouse swipe when pointer is down
    if (!isPointerDownRef.current && e.buttons === 0) return;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    processSwipePoint(pt.x, pt.y);
  };

  const handlePointerUp = () => {
    isPointerDownRef.current = false;
    lastPointerRef.current = null;
  };

  const arenaHeightClass =
    variant === 'full' ? 'h-[520px] sm:h-[580px]' : 'h-[372px]';

  return (
    <div
      data-testid={variant === 'full' ? 'veggie-slash-full' : 'veggie-slash-dock'}
      data-state={hud.phase}
      className="relative rounded-xl overflow-hidden border border-[#3E3024] bg-[#241A13] select-none"
    >
      {/* Isolated Canvas Mount */}
      <div ref={containerRef} className={`relative w-full ${arenaHeightClass}`}>
        <canvas
          ref={canvasRef}
          data-testid="veggie-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="block w-full h-full touch-none cursor-crosshair"
        />

        {/* World-Matched Perimeter HUD (Visible while playing / paused) */}
        {(hud.phase === 'playing' || hud.phase === 'paused') && (
          <div className="pointer-events-none absolute inset-x-0 top-0 p-3.5 sm:p-4 flex items-start justify-between gap-4">
            {/* Top-left Score & Wave Cluster */}
            <div className="space-y-0.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#FDE68A]/85">
                {hud.mode === 'zen' ? `ZEN · ${hud.timeRemaining}S` : `WAVE ${hud.wave} · SCORE`}
              </div>
              <div
                data-testid="veggie-score"
                className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-white leading-none"
                style={{ textShadow: '0 2px 6px rgba(0,0,0,0.65)' }}
              >
                {hud.score}
              </div>
              <div className="text-[11px] font-mono text-white/70 tabular-nums">
                BEST {hud.bestScore}
              </div>
            </div>

            {/* Top-right Vitality Pips & Utility Buttons */}
            <div className="flex flex-col items-end gap-2">
              {hud.mode === 'classic' && (
                <div
                  aria-label={`Lives remaining: ${hud.lives} of ${hud.maxLives}`}
                  className="flex items-center gap-1.5"
                >
                  {Array.from({ length: hud.maxLives }).map((_, idx) => {
                    const filled = idx < hud.lives;
                    return (
                      <svg
                        key={idx}
                        viewBox="0 0 24 24"
                        className="w-6 h-6"
                        aria-hidden="true"
                      >
                        <circle
                          cx="12"
                          cy="13"
                          r="8.5"
                          fill={filled ? '#DC2626' : 'rgba(24,24,27,0.65)'}
                          stroke={filled ? '#FEF2F2' : '#78716C'}
                          strokeWidth="2"
                        />
                        {filled && (
                          <path
                            d="M12 4.5 L9 2.5 L12 3.8 L15 2.5 Z"
                            fill="#4ADE80"
                          />
                        )}
                      </svg>
                    );
                  })}
                </div>
              )}

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handleToggleMute();
                  }}
                  aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-[#1C140E]/85 border border-[#5C4736] text-[#FEF3C7] hover:bg-[#3A2B1F] cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handleTogglePause();
                  }}
                  aria-label={hud.phase === 'paused' ? 'Resume game' : 'Pause game'}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-[#1C140E]/85 border border-[#5C4736] text-[#FEF3C7] hover:bg-[#3A2B1F] cursor-pointer"
                >
                  {hud.phase === 'paused' ? (
                    <Play className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handleStart();
                  }}
                  aria-label="Restart Veggie Slash"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-[#1C140E]/85 border border-[#5C4736] text-[#FEF3C7] hover:bg-[#3A2B1F] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
                {variant === 'dock' && onExpandToFull && (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onExpandToFull();
                    }}
                    aria-label="Expand Veggie Slash to full arena"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-[#1C140E]/85 border border-[#5C4736] text-[#FEF3C7] hover:bg-[#3A2B1F] cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Title Overlay */}
        {hud.phase === 'title' && (
          <div className="absolute inset-0 flex flex-col items-center justify-between p-5 sm:p-7 text-center bg-[#1C140E]/78">
            <div className="w-full flex items-center justify-center sm:justify-between">
              <span className="font-mono text-xs text-[#FDE68A]/90 tabular-nums">
                HIGH SCORE · {hud.bestScore}
              </span>
              {variant === 'full' && (
                <span className="hidden sm:inline font-mono text-xs text-[#D6C8B8]">
                  EARN FASAL COINS &amp; XP
                </span>
              )}
            </div>

            <div className="space-y-3.5 max-w-sm">
              {/* Custom Inline SVG Title Lockup */}
              <svg
                viewBox="0 0 320 68"
                className={variant === 'dock' ? 'w-56 mx-auto' : 'w-64 sm:w-72 mx-auto'}
                role="img"
                aria-label="Veggie Slash"
              >
                <line
                  x1="16"
                  y1="54"
                  x2="304"
                  y2="14"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <text
                  x="160"
                  y="45"
                  textAnchor="middle"
                  fill="#FFFBEB"
                  stroke="#1C140E"
                  strokeWidth="5"
                  paintOrder="stroke"
                  fontFamily="Fraunces, Georgia, serif"
                  fontWeight="700"
                  fontSize="36"
                >
                  VEGGIE SLASH
                </text>
              </svg>

              <p className="text-xs sm:text-sm text-[#E7DDD2] leading-relaxed">
                Hold and drag across flying produce to slice combos and earn checkout coins. Dodge spiky stones.
              </p>

              {/* Mode Selector */}
              <div className="inline-flex p-1 rounded-lg bg-[#140E0A] border border-[#5C4736]">
                <button
                  type="button"
                  onClick={() => handleSelectMode('classic')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    hud.mode === 'classic'
                      ? 'bg-[#D97706] text-white'
                      : 'text-[#D6C8B8] hover:text-white'
                  }`}
                >
                  Classic (3 Lives)
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectMode('zen')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    hud.mode === 'zen'
                      ? 'bg-[#D97706] text-white'
                      : 'text-[#D6C8B8] hover:text-white'
                  }`}
                >
                  Zen (60s)
                </button>
              </div>

              <div className="pt-0.5">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => handleStart()}
                  className="px-7 py-2.5 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] border border-[#4ADE80]/40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Start Slicing
                </button>
              </div>
            </div>

            <div className="text-[11px] font-mono text-[#D6C8B8]/80 whitespace-nowrap">
              Drag to slice · P Pause · R Restart · M Mute
            </div>
          </div>
        )}

        {/* Pause Modal */}
        {hud.phase === 'paused' && (
          <div className="absolute inset-0 flex items-center justify-center p-4 bg-[#140E0A]/78">
            <div className="w-full max-w-xs p-6 rounded-xl bg-[#241A13] border border-[#5C4736] text-center space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#FFFBEB]">
                Game Paused
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[#18110C] border border-[#463629]">
                  <span className="block text-[#D6C8B8]">SCORE</span>
                  <span className="text-lg font-bold text-white tabular-nums">
                    {hud.score}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#18110C] border border-[#463629]">
                  <span className="block text-[#D6C8B8]">WAVE</span>
                  <span className="text-lg font-bold text-[#FBBF24] tabular-nums">
                    {hud.wave}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="w-full py-2 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg cursor-pointer"
                >
                  Resume
                </button>
                <button
                  type="button"
                  onClick={() => handleStart()}
                  className="w-full py-2 text-xs font-semibold text-[#FEF3C7] border border-[#5C4736] hover:bg-[#3A2B1F] rounded-lg cursor-pointer"
                >
                  Restart Run
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Modal */}
        {hud.phase === 'gameover' && (
          <div className="absolute inset-0 flex items-center justify-center p-4 bg-[#140E0A]/82">
            <div className="w-full max-w-sm p-6 rounded-xl bg-[#241A13] border border-[#5C4736] text-center space-y-4">
              <div>
                <p className="text-xs font-mono text-[#FBBF24]">
                  {hud.summary.endReason || 'Run Complete'}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#FFFBEB] mt-0.5">
                  Harvest Slice Summary
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[#18110C] border border-[#463629]">
                  <span className="block text-[#D6C8B8]">SCORE</span>
                  <span className="text-lg font-bold text-white tabular-nums">
                    {hud.summary.score}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#18110C] border border-[#463629]">
                  <span className="block text-[#D6C8B8]">SLICED</span>
                  <span className="text-lg font-bold text-[#4ADE80] tabular-nums">
                    {hud.summary.slicedCount}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#18110C] border border-[#463629]">
                  <span className="block text-[#D6C8B8]">MAX COMBO</span>
                  <span className="text-lg font-bold text-[#FBBF24] tabular-nums">
                    {hud.summary.maxCombo}x
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#D6C8B8]">
                Best Score:{' '}
                <span className="font-mono font-semibold text-white">
                  {hud.summary.bestScore}
                </span>{' '}
                · Veggies sliced count toward Wellness XP &amp; Fasal Coins.
              </p>

              <button
                type="button"
                data-start="true"
                onClick={() => handleStart()}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#16422A] hover:bg-[#1E5637] rounded-lg cursor-pointer"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
