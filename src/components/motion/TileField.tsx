import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type TileFieldProps = {
  /** density profile: 'hero' = dense at bottom & edges, empty around centre-top headline; 'right' = dense on right half fading leftwards; 'edge' = sparse band along bottom */
  variant?: "hero" | "right" | "edge";
  /** elements whose bounding boxes (plus ~1.8 cell pitch) must stay clear of tiles; measured relative to the canvas container */
  clearRefs?: React.RefObject<HTMLElement | null>[];
  /** optional element the intro ripple starts from (e.g. the primary CTA); defaults to container centre-bottom */
  originRef?: React.RefObject<HTMLElement | null>;
  /** play the load-in ripple (default true); false shows the field already settled */
  intro?: boolean;
  className?: string;
};

/* ------------------------------------------------------------------ */
/* constants                                                            */
/* ------------------------------------------------------------------ */

const BONE = [240, 241, 233] as const;
const REMOTE = [251, 255, 201] as const;
const LUMS = [0.1, 0.13, 0.2, 0.29];

const TILE_RATIO = 0.916;
const DPR_CAP = 2;
const DT_CAP = 0.033;

const INTRO_SPEED = 1100; // px/s
const INTRO_RATE = 3.2; // progress per second
const CLICK_SPEED = 760;
const AMBIENT_SPEED = 420;
const AMBIENT_POWER = 0.35;
const GLOW_DECAY = 1.1; // seconds for glow 1 -> 0
const SHRINK = 0.3;
const CURSOR_RADIUS = 3; // pitches
const CURSOR_BRIGHT = 0.3;
const CURSOR_TINT = 0.6; // how far hovered tiles lean toward the lemon accent
const HOVER_LIFT = 0.08; // tile under the pointer pops by 8%
const TRAIL_SPEED = 320; // px/s, soft ripple left when the pointer crosses into a new tile
const TRAIL_POWER = 0.22;
const CLICK_POWER = 1.4;
const ECHO_SPEED = 380; // slower second ring after a click
const ECHO_POWER = 0.5;
const ECHO_DELAY = 0.12; // s
const CLEAR_PAD = 1.8; // pitches
const SHAPE_TICK = 0.25;

const MAX_RIPPLES = 12;
// ripple layout in a flat Float32Array
const RP_X = 0,
  RP_Y = 1,
  RP_T0 = 2,
  RP_SPEED = 3,
  RP_POWER = 4,
  RP_PREV = 5,
  RP_MAX = 6,
  RP_SHUFFLE = 7,
  RP_ALIVE = 8,
  RP_STRIDE = 9;

/* colour LUT: lum (0..1 in 1/100 steps) x mix toward remote (0..1 in 1/10 steps) */
const L_STEPS = 100;
const M_STEPS = 10;
let COLOR_LUT: string[] | null = null;
function colorLut(): string[] {
  if (COLOR_LUT) return COLOR_LUT;
  const lut: string[] = new Array((L_STEPS + 1) * (M_STEPS + 1));
  for (let m = 0; m <= M_STEPS; m++) {
    const k = m / M_STEPS;
    const r = BONE[0] + (REMOTE[0] - BONE[0]) * k;
    const g = BONE[1] + (REMOTE[1] - BONE[1]) * k;
    const b = BONE[2] + (REMOTE[2] - BONE[2]) * k;
    for (let l = 0; l <= L_STEPS; l++) {
      const f = l / L_STEPS;
      lut[m * (L_STEPS + 1) + l] = `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`;
    }
  }
  COLOR_LUT = lut;
  return lut;
}

/* ------------------------------------------------------------------ */
/* math helpers                                                         */
/* ------------------------------------------------------------------ */

function hash(c: number, r: number, k: number) {
  const v = Math.sin(c * 127.1 + r * 311.7 + k * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function density(variant: "hero" | "right" | "edge", x: number, y: number) {
  switch (variant) {
    case "right":
      return smoothstep(0.35, 1, x) * (0.6 + 0.4 * y);
    case "edge":
      return smoothstep(0.6, 1, y) * 0.8;
    default: {
      const e = 2 * x - 1;
      return smoothstep(0.12, 0.85, y) * (0.55 + 0.4 * e * e);
    }
  }
}

/** overshoot scale-in: R(0)=0, R(1)=1 */
function overshoot(e: number) {
  const u = e - 1;
  return 1 + 2.4 * u * u * u + 1.4 * u * u;
}

/* ------------------------------------------------------------------ */
/* field state                                                          */
/* ------------------------------------------------------------------ */

type Field = {
  n: number;
  pitch: number;
  size: number; // tile side
  cx: Float32Array;
  cy: Float32Array;
  lum: Float32Array;
  start: Float32Array; // intro start time
  glow: Float32Array;
  rad: Float32Array; // 4n current radii (fraction of size, 0..1) tl,tr,br,bl
  base: Float32Array; // 4n resting target radii
  exposed: Uint8Array; // bitmask of exposed corners (1=tl,2=tr,4=br,8=bl)
  accent: number; // index of lemon tile, -1 if none
  maxDist: number; // diagonal, for killing ripples
};

/** choose a resting shape for tile i: square or one full quarter-round on an exposed corner */
function pickShape(f: Field, i: number, rnd: number) {
  const mask = f.exposed[i];
  const o = i * 4;
  f.base[o] = f.base[o + 1] = f.base[o + 2] = f.base[o + 3] = 0;
  if (!mask) return;
  // count exposed corners; one extra slot means "stay square"
  let count = 0;
  for (let b = 0; b < 4; b++) if (mask & (1 << b)) count++;
  let pick = Math.floor(rnd * (count + 1));
  if (pick >= count) return;
  for (let b = 0; b < 4; b++) {
    if (mask & (1 << b)) {
      if (pick === 0) {
        f.base[o + b] = 1;
        return;
      }
      pick--;
    }
  }
}

/* ------------------------------------------------------------------ */
/* component                                                            */
/* ------------------------------------------------------------------ */

export function TileField({ variant = "hero", clearRefs, originRef, intro = true, className }: TileFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // keep latest refs without re-running the effect when the parent passes a fresh array
  const clearRefsRef = useRef(clearRefs);
  const originRefRef = useRef(originRef);
  clearRefsRef.current = clearRefs;
  originRefRef.current = originRef;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lut = colorLut();
    const hasRoundRect = typeof ctx.roundRect === "function";
    const radii = [0, 0, 0, 0]; // reused for roundRect

    let disposed = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let field: Field | null = null;
    let spot: HTMLCanvasElement | null = null; // pre-rendered cursor spotlight sprite

    // animation clock (only advances while running, so the intro never gets skipped)
    let time = 0;
    let introEnd = 0;
    let shapeTimer = 0;
    let rippleTimer = 4 + Math.random() * 4;

    // pointer (canvas-local)
    let pClientX = 0;
    let pClientY = 0;
    let pHas = false;
    let px = 0;
    let py = 0;
    let pInside = false;
    let spotAlpha = 0;
    let hoverTile = -1; // tile index under the pointer this frame
    let prevHover = -1;

    const ripples = new Float32Array(MAX_RIPPLES * RP_STRIDE);

    /* ---------------- grid build ---------------- */

    function localRect(el: HTMLElement, cr: DOMRect) {
      const r = el.getBoundingClientRect();
      return { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height };
    }

    function build() {
      const cr = container!.getBoundingClientRect();
      width = Math.max(1, Math.round(cr.width));
      height = Math.max(1, Math.round(cr.height));
      dpr = Math.min(DPR_CAP, window.devicePixelRatio || 1);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;

      const pitch = Math.min(88, Math.max(48, width / 16));
      const size = pitch * TILE_RATIO;
      const cols = Math.ceil(width / pitch) + 1;
      const rows = Math.ceil(height / pitch) + 1;
      const ox = (width - cols * pitch) / 2;
      const oy = height - rows * pitch; // align grid to bottom edge

      // clear zones
      const pad = CLEAR_PAD * pitch;
      const zones: { x0: number; y0: number; x1: number; y1: number }[] = [];
      for (const ref of clearRefsRef.current ?? []) {
        const el = ref?.current;
        if (!el) continue;
        const r = localRect(el, cr);
        if (r.w === 0 && r.h === 0) continue;
        zones.push({ x0: r.x - pad, y0: r.y - pad, x1: r.x + r.w + pad, y1: r.y + r.h + pad });
      }

      // occupancy
      const occ = new Uint8Array(cols * rows);
      let n = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ox + (c + 0.5) * pitch;
          const y = oy + (r + 0.5) * pitch;
          if (x < -pitch * 0.5 || y < -pitch * 0.5) continue;
          const d = density(variant, Math.min(1, Math.max(0, x / width)), Math.min(1, Math.max(0, y / height)));
          if (hash(c, r, 0) >= d) continue;
          let blocked = false;
          for (let z = 0; z < zones.length; z++) {
            const zn = zones[z];
            if (x >= zn.x0 && x <= zn.x1 && y >= zn.y0 && y <= zn.y1) {
              blocked = true;
              break;
            }
          }
          if (blocked) continue;
          occ[r * cols + c] = 1;
          n++;
        }
      }
      const at = (c: number, r: number) => (c < 0 || r < 0 || c >= cols || r >= rows ? 0 : occ[r * cols + c]);

      // intro origin
      let ox0 = width / 2;
      let oy0 = height;
      const oel = originRefRef.current?.current;
      if (oel) {
        const r = localRect(oel, cr);
        ox0 = r.x + r.w / 2;
        oy0 = r.y + r.h / 2;
      }

      const prev = field;
      const f: Field = {
        n,
        pitch,
        size,
        cx: new Float32Array(n),
        cy: new Float32Array(n),
        lum: new Float32Array(n),
        start: new Float32Array(n),
        glow: new Float32Array(n),
        rad: new Float32Array(n * 4),
        base: new Float32Array(n * 4),
        exposed: new Uint8Array(n),
        accent: -1,
        maxDist: Math.hypot(width, height),
      };

      const introDone = prev !== null && time > introEnd;
      let maxStart = 0;
      const ax = width * 0.8;
      const ay = height * 0.82;
      let bestD = Infinity;
      let i = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!occ[r * cols + c]) continue;
          const x = ox + (c + 0.5) * pitch;
          const y = oy + (r + 0.5) * pitch;
          f.cx[i] = x;
          f.cy[i] = y;
          f.lum[i] = LUMS[Math.floor(hash(c, r, 1) * LUMS.length) % LUMS.length];
          const L = at(c - 1, r);
          const R = at(c + 1, r);
          const T = at(c, r - 1);
          const B = at(c, r + 1);
          let mask = 0;
          if (!L && !T) mask |= 1;
          if (!R && !T) mask |= 2;
          if (!R && !B) mask |= 4;
          if (!L && !B) mask |= 8;
          f.exposed[i] = mask;
          pickShape(f, i, hash(c, r, 2));
          for (let k = 0; k < 4; k++) f.rad[i * 4 + k] = f.base[i * 4 + k];

          if (introDone || reduced || !intro) {
            f.start[i] = -100;
          } else {
            const s = Math.hypot(x - ox0, y - oy0) / INTRO_SPEED;
            f.start[i] = s;
            if (s > maxStart) maxStart = s;
          }

          // accent anchor: nearest tile within the bottom-right third
          if (x > width * 0.6 && y > height * 0.55) {
            const d = Math.hypot(x - ax, y - ay);
            if (d < bestD) {
              bestD = d;
              f.accent = i;
            }
          }
          i++;
        }
      }
      field = f;
      if (!introDone && !reduced && intro) {
        introEnd = maxStart + 1 / INTRO_RATE;
        if (!prev) {
          time = 0;
          addRipple(ox0, oy0, INTRO_SPEED, 0.55, false);
        }
      }

      // spotlight sprite
      if (!reduced) {
        const rad = CURSOR_RADIUS * pitch;
        const sz = Math.ceil(rad * 2 * dpr);
        const sc = spot ?? document.createElement("canvas");
        sc.width = sz;
        sc.height = sz;
        const sctx = sc.getContext("2d");
        if (sctx) {
          sctx.clearRect(0, 0, sz, sz);
          const g = sctx.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2);
          g.addColorStop(0, "rgba(251,255,201,0.075)");
          g.addColorStop(0.5, "rgba(251,255,201,0.03)");
          g.addColorStop(1, "rgba(251,255,201,0)");
          sctx.fillStyle = g;
          sctx.fillRect(0, 0, sz, sz);
        }
        spot = sc;
      }
      updatePointerLocal();
    }

    /* ---------------- ripples ---------------- */

    function addRipple(x: number, y: number, speed: number, power: number, shuffle: boolean, delay = 0) {
      // reuse a dead slot, otherwise the oldest
      let slot = -1;
      let oldest = Infinity;
      let oldestSlot = 0;
      for (let s = 0; s < MAX_RIPPLES; s++) {
        const o = s * RP_STRIDE;
        if (!ripples[o + RP_ALIVE]) {
          slot = s;
          break;
        }
        if (ripples[o + RP_T0] < oldest) {
          oldest = ripples[o + RP_T0];
          oldestSlot = s;
        }
      }
      if (slot < 0) slot = oldestSlot;
      const o = slot * RP_STRIDE;
      ripples[o + RP_X] = x;
      ripples[o + RP_Y] = y;
      ripples[o + RP_T0] = time + delay;
      ripples[o + RP_SPEED] = speed;
      ripples[o + RP_POWER] = power;
      ripples[o + RP_PREV] = -1;
      ripples[o + RP_MAX] = (field ? field.maxDist + field.pitch * 3 : 4000);
      ripples[o + RP_SHUFFLE] = shuffle ? 1 : 0;
      ripples[o + RP_ALIVE] = 1;
    }

    /* ---------------- frame ---------------- */

    function draw(dt: number, animate: boolean) {
      const f = field;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      if (!f) return;
      const pitch = f.pitch;
      const size = f.size;
      const half = size / 2;
      const ringW = 0.9 * pitch;
      const cursorR = CURSOR_RADIUS * pitch;
      const cursorOn = animate && pInside && pHas;
      const kFast = 1 - Math.exp(-12 * dt);
      const kSlow = 1 - Math.exp(-6 * dt);
      const decay = dt / GLOW_DECAY;

      // ambient timers
      if (animate) {
        shapeTimer += dt;
        while (shapeTimer >= SHAPE_TICK) {
          shapeTimer -= SHAPE_TICK;
          if (f.n) pickShape(f, Math.floor(Math.random() * f.n), Math.random());
        }
        rippleTimer -= dt;
        if (rippleTimer <= 0) {
          rippleTimer = 4 + Math.random() * 4;
          if (f.n) {
            const j = Math.floor(Math.random() * f.n);
            addRipple(f.cx[j], f.cy[j], AMBIENT_SPEED, AMBIENT_POWER, false);
          }
        }
        // ripple radii
        for (let s = 0; s < MAX_RIPPLES; s++) {
          const o = s * RP_STRIDE;
          if (!ripples[o + RP_ALIVE]) continue;
          const rr = (time - ripples[o + RP_T0]) * ripples[o + RP_SPEED];
          if (rr > ripples[o + RP_MAX]) ripples[o + RP_ALIVE] = 0;
        }
      }

      // spotlight
      spotAlpha += ((cursorOn ? 1 : 0) - spotAlpha) * (animate ? 1 - Math.exp(-6 * dt) : 0);
      if (spot && spotAlpha > 0.01) {
        ctx!.globalAlpha = spotAlpha;
        ctx!.drawImage(spot, px - cursorR, py - cursorR, cursorR * 2, cursorR * 2);
        ctx!.globalAlpha = 1;
      }

      const breathe = 0.3 + 0.04 * Math.sin(time * 0.9);
      hoverTile = -1;

      for (let i = 0; i < f.n; i++) {
        const x = f.cx[i];
        const y = f.cy[i];
        const o = i * 4;

        // intro scale
        let scale = 1;
        if (animate) {
          const p = (time - f.start[i]) * INTRO_RATE;
          if (p <= 0) continue;
          if (p < 1) scale = overshoot(p);
        }

        // ripples
        let ring = 0;
        if (animate) {
          for (let s = 0; s < MAX_RIPPLES; s++) {
            const ro = s * RP_STRIDE;
            if (!ripples[ro + RP_ALIVE]) continue;
            const dx = x - ripples[ro + RP_X];
            const dy = y - ripples[ro + RP_Y];
            const d = Math.sqrt(dx * dx + dy * dy);
            const rr = (time - ripples[ro + RP_T0]) * ripples[ro + RP_SPEED];
            const q = (d - rr) / ringW;
            if (q > -4 && q < 4) ring += Math.exp(-q * q) * ripples[ro + RP_POWER];
            if (ripples[ro + RP_SHUFFLE] && d > ripples[ro + RP_PREV] && d <= rr) pickShape(f, i, Math.random());
          }
          const g = f.glow[i] - decay;
          f.glow[i] = g > ring ? g : ring;
          if (f.glow[i] < 0) f.glow[i] = 0;
          scale *= 1 - SHRINK * (ring > 1 ? 1 : ring);
        }

        // cursor
        let prox = 0;
        let quad = -1;
        if (cursorOn) {
          const dx = px - x;
          const dy = py - y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < cursorR) {
            prox = 1 - d / cursorR;
            prox = prox * prox * (3 - 2 * prox);
            quad = dy < 0 ? (dx < 0 ? 0 : 1) : dx < 0 ? 3 : 2;
          }
          if (Math.abs(dx) <= half && Math.abs(dy) <= half) {
            hoverTile = i;
            scale *= 1 + HOVER_LIFT;
          }
        }

        // radii lerp
        if (animate) {
          const k = quad >= 0 ? kFast : kSlow;
          for (let c = 0; c < 4; c++) {
            const b = f.base[o + c];
            const t = quad >= 0 ? b * (1 - prox) + (c === quad ? prox : 0) : b;
            f.rad[o + c] += (t - f.rad[o + c]) * k;
          }
        }

        const s = size * scale;
        if (s < 0.5) continue;

        // colour
        const glow = f.glow[i];
        let lum: number;
        let mix: number;
        if (i === f.accent) {
          lum = (animate ? breathe : 0.3) + glow * 0.45 + prox * CURSOR_BRIGHT;
          mix = 1;
        } else {
          lum = f.lum[i] + glow * 0.45 + prox * CURSOR_BRIGHT + (i === hoverTile ? 0.18 : 0);
          mix = glow * 1.2 + prox * CURSOR_TINT + (i === hoverTile ? 0.3 : 0);
        }
        if (lum > 1) lum = 1;
        if (mix > 1) mix = 1;
        ctx!.fillStyle = lut[Math.round(mix * M_STEPS) * (L_STEPS + 1) + Math.round(lum * L_STEPS)];

        const hs = half * scale;
        ctx!.beginPath();
        if (hasRoundRect) {
          radii[0] = f.rad[o] * s;
          radii[1] = f.rad[o + 1] * s;
          radii[2] = f.rad[o + 2] * s;
          radii[3] = f.rad[o + 3] * s;
          ctx!.roundRect(x - hs, y - hs, s, s, radii);
        } else {
          ctx!.rect(x - hs, y - hs, s, s);
        }
        ctx!.fill();
      }

      // crossing into a new tile leaves a soft ripple trail
      if (animate && hoverTile !== prevHover) {
        if (hoverTile >= 0) addRipple(f.cx[hoverTile], f.cy[hoverTile], TRAIL_SPEED, TRAIL_POWER, false);
        prevHover = hoverTile;
      }

      // record ripple radii for "ring passed" detection next frame
      if (animate) {
        for (let s = 0; s < MAX_RIPPLES; s++) {
          const o = s * RP_STRIDE;
          if (ripples[o + RP_ALIVE]) ripples[o + RP_PREV] = (time - ripples[o + RP_T0]) * ripples[o + RP_SPEED];
        }
      }
    }

    /* ---------------- pointer ---------------- */

    function updatePointerLocal() {
      if (!pHas) return;
      const r = container!.getBoundingClientRect();
      px = pClientX - r.left;
      py = pClientY - r.top;
      pInside = px >= 0 && py >= 0 && px <= r.width && py <= r.height;
    }

    const onMove = (e: PointerEvent) => {
      pClientX = e.clientX;
      pClientY = e.clientY;
      pHas = true;
      updatePointerLocal();
    };
    const onDown = (e: PointerEvent) => {
      pClientX = e.clientX;
      pClientY = e.clientY;
      pHas = true;
      updatePointerLocal();
      if (!pInside) return;
      addRipple(px, py, CLICK_SPEED, CLICK_POWER, true);
      addRipple(px, py, ECHO_SPEED, ECHO_POWER, false, ECHO_DELAY);
      // the clicked tile flips shape and flashes straight away
      const f = field;
      if (f) {
        let best = -1;
        let bestD = Infinity;
        for (let i = 0; i < f.n; i++) {
          const d = (f.cx[i] - px) ** 2 + (f.cy[i] - py) ** 2;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        }
        if (best >= 0 && bestD <= (f.pitch * 0.75) ** 2) {
          pickShape(f, best, Math.random());
          f.glow[best] = 1.5;
        }
      }
    };
    const onLeave = () => {
      pInside = false;
    };
    const onScroll = () => updatePointerLocal();

    /* ---------------- loop control ---------------- */

    let raf = 0;
    let last = 0;
    let inView = true;
    let resizeTimer = 0;

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;
      let dt = last ? (now - last) / 1000 : 0;
      last = now;
      if (dt > DT_CAP) dt = DT_CAP;
      if (dt < 0) dt = 0;
      time += dt;
      draw(dt, true);
      schedule();
    };
    function schedule() {
      if (disposed || raf || !inView || document.hidden) return;
      raf = requestAnimationFrame(tick);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (disposed) return;
        build();
        if (reduced) draw(0, false);
      }, 100);
    };

    build();

    const ro = new ResizeObserver(onResize);
    ro.observe(container);
    for (const ref of clearRefsRef.current ?? []) if (ref?.current) ro.observe(ref.current);

    if (reduced) {
      draw(0, false);
      return () => {
        disposed = true;
        window.clearTimeout(resizeTimer);
        ro.disconnect();
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        if (inView) schedule();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(container);

    const onVis = () => {
      if (document.hidden) stop();
      else schedule();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    schedule();

    return () => {
      disposed = true;
      stop();
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [variant, intro]);

  return (
    <div ref={containerRef} className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default TileField;
