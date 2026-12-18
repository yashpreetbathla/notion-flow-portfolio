import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type IsoVariant = "sheet" | "bridge" | "ink" | "judge" | "split" | "network" | "heap";

/* ------------------------------------------------------------------
   Math helpers
   ------------------------------------------------------------------ */
const C30 = Math.cos(Math.PI / 6);
const TAU = Math.PI * 2;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const bob = (t: number, period: number, amp: number, phase = 0) =>
  Math.sin((t / period) * TAU + phase) * amp;
const frac = (x: number) => x - Math.floor(x);

type RGB = [number, number, number];
type V3 = [number, number, number];

const BONE: RGB = [240, 241, 233];
const LEMON: RGB = [251, 255, 201];
const BASE_LUM = 0.17;
const FACE = { top: 1, left: 0.68, right: 0.46 };

const rgb = (c: RGB, a = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const scaleRGB = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];

type BoxOpts = {
  /** Bone luminance for the grey material (default .17). */
  lum?: number;
  /** 0..1 blend toward lemon. */
  mix?: number;
  /** Global alpha. */
  alpha?: number;
  /** Edge stroke alpha. */
  edge?: number;
};

type LineOpts = {
  color?: RGB;
  alpha?: number;
  width?: number;
  dash?: number[];
  offset?: number;
};

type Bounds = { u0: number; u1: number; v0: number; v1: number; z0: number; z1: number };

/* ------------------------------------------------------------------
   Isometric painter
   ------------------------------------------------------------------ */
class Iso {
  s = 1;
  ox = 0;
  oy = 0;

  constructor(public ctx: CanvasRenderingContext2D) {}

  fit(b: Bounds, W: number, H: number) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const u of [b.u0, b.u1])
      for (const v of [b.v0, b.v1])
        for (const z of [b.z0, b.z1]) {
          const x = (u - v) * C30;
          const y = (u + v) / 2 - z;
          minX = Math.min(minX, x); maxX = Math.max(maxX, x);
          minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        }
    const pad = Math.max(14, Math.min(W, H) * 0.12);
    const s = Math.min((W - pad * 2) / (maxX - minX), (H - pad * 2) / (maxY - minY));
    this.s = Math.max(1, s);
    this.ox = W / 2 - ((minX + maxX) / 2) * this.s;
    this.oy = H / 2 - ((minY + maxY) / 2) * this.s;
  }

  p(u: number, v: number, z: number): [number, number] {
    return [this.ox + (u - v) * C30 * this.s, this.oy + ((u + v) / 2 - z) * this.s];
  }

  path(pts: V3[], close = true) {
    const { ctx } = this;
    ctx.beginPath();
    pts.forEach(([u, v, z], i) => {
      const [x, y] = this.p(u, v, z);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (close) ctx.closePath();
  }

  box(u: number, v: number, z: number, w: number, d: number, h: number, o: BoxOpts = {}) {
    const { ctx } = this;
    const lum = o.lum ?? BASE_LUM;
    const mix = clamp(o.mix ?? 0);
    const alpha = o.alpha ?? 1;
    if (alpha <= 0.002) return;
    const base = mixRGB(scaleRGB(BONE, lum), LEMON, mix);
    const edge = mixRGB(BONE, LEMON, mix);
    const edgeA = lerp(o.edge ?? 0.2, 0.55, mix);
    const u1 = u + w, v1 = v + d, z1 = z + h;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    ctx.lineJoin = "round";
    ctx.strokeStyle = rgb(edge, edgeA);

    // Left face (v = v1, faces viewer-left)
    this.path([[u, v1, z], [u1, v1, z], [u1, v1, z1], [u, v1, z1]]);
    ctx.fillStyle = rgb(scaleRGB(base, FACE.left));
    ctx.fill();
    ctx.stroke();
    // Right face (u = u1, faces viewer-right)
    this.path([[u1, v, z], [u1, v1, z], [u1, v1, z1], [u1, v, z1]]);
    ctx.fillStyle = rgb(scaleRGB(base, FACE.right));
    ctx.fill();
    ctx.stroke();
    // Top face
    this.path([[u, v, z1], [u1, v, z1], [u1, v1, z1], [u, v1, z1]]);
    ctx.fillStyle = rgb(scaleRGB(base, FACE.top));
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  line(pts: V3[], o: LineOpts = {}) {
    const { ctx } = this;
    const alpha = o.alpha ?? 1;
    if (alpha <= 0.002 || pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = rgb(o.color ?? BONE, alpha);
    ctx.lineWidth = o.width ?? 1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (o.dash) {
      ctx.setLineDash(o.dash);
      ctx.lineDashOffset = o.offset ?? 0;
    }
    this.path(pts, false);
    ctx.stroke();
    ctx.restore();
  }

  floor(b: Bounds, W: number, H: number) {
    const { ctx } = this;
    const u0 = Math.floor(b.u0) - 2, u1 = Math.ceil(b.u1) + 2;
    const v0 = Math.floor(b.v0) - 2, v1 = Math.ceil(b.v1) + 2;
    ctx.save();
    ctx.strokeStyle = rgb(BONE, 0.11);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let u = u0; u <= u1; u++) {
      const [ax, ay] = this.p(u, v0, 0);
      const [bx, by] = this.p(u, v1, 0);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    for (let v = v0; v <= v1; v++) {
      const [ax, ay] = this.p(u0, v, 0);
      const [bx, by] = this.p(u1, v, 0);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    ctx.stroke();

    // Radial fade mask — applied only to what has been drawn so far (the grid).
    const [cx, cy] = this.p((b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2, 0);
    const r = Math.max(W, H) * 0.6;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.45, "rgba(0,0,0,0.7)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

/* ------------------------------------------------------------------
   Scenes
   ------------------------------------------------------------------ */
type Scene = {
  period: number;
  staticT: number;
  bounds: Bounds;
  draw: (g: Iso, t: number) => void;
};

/** UI Sheet — stacked card slabs, a lemon progress bar fills row by row. */
const sheet: Scene = {
  period: 10,
  staticT: 7.4,
  bounds: { u0: -0.1, u1: 5.4, v0: -0.1, v1: 4.4, z0: 0, z1: 1.0 },
  draw(g, t) {
    const lift = bob(t, 5, 0.05);
    const reset = 1 - smoothstep(8.6, 9.6, t);
    g.box(0.3, 0.3, 0, 5, 4, 0.16, { lum: 0.1 });
    g.box(0.15, 0.15, 0.2 + lift * 0.5, 5, 4, 0.16, { lum: 0.13 });
    const top = 0.4 + lift;
    g.box(0, 0, top, 5, 4, 0.2);
    const z = top + 0.2;

    for (let i = 0; i < 4; i++) {
      const rv = 0.35 + i * 0.9;
      const a = 0.6 + i * 1.6;
      const p = easeOutCubic((t - a) / 1.2) * reset;
      const done = smoothstep(a + 1.0, a + 1.4, t) * reset;
      const pop = Math.sin(Math.PI * clamp((t - a - 1.0) / 0.45)) * 0.18 * reset;

      g.box(0.35, rv, z, 4.3, 0.6, 0.08, { lum: 0.21 });
      // checkbox
      g.box(0.55, rv + 0.15, z + 0.08, 0.3, 0.3, 0.1 + pop, { lum: 0.26, mix: done });
      // track
      g.box(1.1, rv + 0.23, z + 0.08, 3.3, 0.14, 0.02, { lum: 0.3, edge: 0.08 });
      // fill
      if (p > 0.01) g.box(1.1, rv + 0.23, z + 0.08, 3.3 * p, 0.14, 0.05, { mix: 1, edge: 0.3 });
    }
  },
};

/** MCP bridge — agent and browser blocks joined by a two-lane dashed wire. */
const bridge: Scene = {
  period: 8,
  staticT: 2.6,
  bounds: { u0: -0.1, u1: 6.1, v0: -0.1, v1: 1.7, z0: 0, z1: 2.1 },
  draw(g, t) {
    const AU = 1.6, BU = 4.2, WZ = 0.62;
    const span = BU - AU;
    const PK = 0.22;

    // agent
    g.box(0, 0, 0, 1.6, 1.6, 1.3);
    g.box(0.55, 0.55, 1.3 + 0.12 + bob(t, 2, 0.1), 0.5, 0.5, 0.5, { lum: 0.24 });

    // lanes: far = outbound (agent → browser), near = return
    const lanes = [
      { v: 0.5, dir: 1, rate: 1 / 2 },
      { v: 1.1, dir: -1, rate: 3 / 8 },
    ];
    for (const lane of lanes) {
      const from: V3 = lane.dir > 0 ? [AU, lane.v, WZ] : [BU, lane.v, WZ];
      const to: V3 = lane.dir > 0 ? [BU, lane.v, WZ] : [AU, lane.v, WZ];
      g.line([from, to], { alpha: 0.32, width: 1.2, dash: [3, 4], offset: -t * 14 });

      for (let k = 0; k < 3; k++) {
        const x = t * lane.rate + k / 3;
        const f = frac(x);
        const cycle = Math.floor(x);
        const lemon = lane.dir > 0 && k === 0 && cycle === 1;
        const fade = smoothstep(0, 0.12, f) * (1 - smoothstep(0.88, 1, f));
        const along = lane.dir > 0 ? f : 1 - f;
        const u = AU + (span - PK) * along;
        g.box(u, lane.v - PK / 2, WZ - PK / 2, PK, PK, PK, {
          lum: 0.34,
          mix: lemon ? 1 : 0,
          alpha: fade,
        });
      }
    }

    // browser
    g.box(BU, 0, 0, 1.8, 1.6, 1.5);
    const bz = 1.5;
    g.box(BU + 0.15, 0.15, bz, 1.5, 0.32, 0.06, { lum: 0.28 });
    for (let i = 0; i < 3; i++) {
      const v = 0.75 + i * 0.25;
      const len = [1.2, 0.8, 1.0][i];
      g.line([[BU + 0.2, v, bz], [BU + 0.2 + len, v, bz]], { alpha: 0.22 });
    }
  },
};

/** InkLayer — a lemon pen stroke draws a squiggle across a page, fades, repeats. */
const ink: Scene = {
  period: 7,
  staticT: 4.6,
  bounds: { u0: -0.1, u1: 5.1, v0: -0.1, v1: 3.7, z0: 0, z1: 1.5 },
  draw(g, t) {
    const lift = bob(t, 3.5, 0.04);
    const pz = 0.12 + lift;
    g.box(0, 0, lift, 5, 3.6, 0.12, { lum: 0.2 });
    for (let i = 0; i < 5; i++) {
      const v = 0.55 + i * 0.6;
      g.line([[0.4, v, pz], [4.6, v, pz]], { alpha: 0.08 });
    }

    const curve = (s: number): V3 => [
      0.6 + 3.8 * s,
      1.55 + 0.7 * Math.sin(TAU * 2 * s) * (1 - 0.35 * s) + 0.18 * Math.sin(TAU * 5.3 * s),
      pz,
    ];
    const under = (s: number): V3 => [0.9 + 3.2 * s, 3.05 + 0.05 * Math.sin(TAU * 1.5 * s), pz];

    const d1 = smoothstep(0.5, 3.3, t);
    const d2 = smoothstep(3.45, 4.15, t);
    const fade = 1 - smoothstep(5.0, 6.0, t);

    const N = 90;
    const pts1: V3[] = [];
    for (let i = 0; i <= Math.ceil(N * d1); i++) pts1.push(curve(Math.min(i / N, d1)));
    g.line(pts1, { color: LEMON, alpha: 0.95 * fade, width: 1.6 });
    const pts2: V3[] = [];
    for (let i = 0; i <= Math.ceil(30 * d2); i++) pts2.push(under(Math.min(i / 30, d2)));
    g.line(pts2, { color: LEMON, alpha: 0.6 * fade, width: 1.2 });

    // pen
    let tip: V3;
    if (t < 3.3) tip = curve(d1);
    else if (t < 3.45) {
      const k = smoothstep(3.3, 3.45, t);
      const a = curve(1), b = under(0);
      tip = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), pz + Math.sin(Math.PI * k) * 0.25];
    } else tip = under(d2);
    // Lifts off after the underline and stays up; descends again at loop start.
    const hover = easeOutCubic((t - 4.2) / 0.8) * 0.9 + (1 - easeOutCubic(t / 0.5)) * 0.9;
    const pa = 1 - smoothstep(4.6, 5.4, t) + smoothstep(6.2, 6.9, t);
    const startTip = curve(0);
    if (t > 5.4) tip = startTip;
    const PW = 0.16;
    const zt = tip[2] + 0.02 + hover;
    g.box(tip[0] - PW / 2, tip[1] - PW / 2, zt, PW, PW, 0.12, { mix: 1, alpha: clamp(pa) });
    g.box(tip[0] - PW / 2, tip[1] - PW / 2, zt + 0.12, PW, PW, 0.95, { lum: 0.3, alpha: clamp(pa) });
  },
};

/** Cypress MCP — test-case cubes light up one by one; the last passes in lemon. */
const judge: Scene = {
  period: 9,
  staticT: 7.2,
  bounds: { u0: -0.35, u1: 6.95, v0: -0.25, v1: 1.05, z0: 0, z1: 2.0 },
  draw(g, t) {
    const n = 6, gap = 1.15, S = 0.8;
    const reset = 1 - smoothstep(7.8, 8.7, t);
    g.box(-0.3, -0.25, 0, (n - 1) * gap + S + 0.6, 1.3, 0.2, { lum: 0.12 });

    const at = (i: number) => 0.7 + i * 0.95;
    let head = 0;
    for (let i = 1; i < n; i++) head += smoothstep(at(i) - 0.5, at(i) - 0.1, t);
    head *= reset;

    for (let i = 0; i < n; i++) {
      const a = at(i);
      const lit = smoothstep(a, a + 0.25, t) * reset;
      const hop = Math.sin(Math.PI * clamp((t - a) / 0.5)) * 0.28;
      const last = i === n - 1;
      g.box(i * gap, 0, 0.2 + hop, S, S, S, {
        lum: lerp(0.17, last ? 0.17 : 0.42, lit),
        mix: last ? lit : 0,
      });
    }

    const hu = head * gap + S / 2;
    const hz = 1.75 + bob(t, 3, 0.05);
    g.line([[hu, S / 2, hz], [hu, S / 2, 0.2 + S + 0.05]], {
      alpha: 0.3,
      dash: [2, 3],
      offset: t * 10,
    });
    g.box(hu - 0.3, S / 2 - 0.3, hz, 0.6, 0.6, 0.08, { lum: 0.3 });
  },
};

/** SplitUp — one block splits into three slices that drift apart and rejoin. */
const split: Scene = {
  period: 8,
  staticT: 3.4,
  bounds: { u0: -1.0, u1: 3.0, v0: -1.0, v1: 2.8, z0: 0, z1: 2.3 },
  draw(g, t) {
    const sep =
      easeOutCubic((t - 1.4) / 1.2) * (1 - smoothstep(4.8, 6.2, t));
    const SW = 0.6, D = 1.8, H = 1.3;
    const offs: [number, number][] = [
      [-0.75, 0.7],
      [0, -0.8],
      [0.8, 0.55],
    ];
    const slices = offs.map(([du, dv], i) => {
      const u = i * SW + du * sep;
      const v = dv * sep;
      const z = sep * (0.12 + bob(t, 4, 0.1, i * 2.1));
      return { i, u, v, z };
    });

    // floor links (only visible in the gaps)
    const c = (s: (typeof slices)[number]): V3 => [s.u + SW / 2, s.v + D / 2, 0.02];
    const mid = slices[1];
    for (const s of [slices[0], slices[2]]) {
      g.line([c(mid), c(s)], { alpha: 0.35 * sep, width: 1.2, dash: [3, 4], offset: -t * 12 });
    }

    const order = [...slices].sort((a, b) => a.u + a.v - (b.u + b.v));
    for (const s of order) g.box(s.u, s.v, s.z, SW, D, H, { lum: 0.18 + 0.02 * s.i });

    // three lemon coins: stacked on the merged block, hop to their own slice when split
    const arc = Math.sin(Math.PI * clamp(sep)) * 0.5;
    const CW = 0.34;
    for (let k = 0; k < 3; k++) {
      const s = slices[k];
      const fromU = SW * 1.5 - CW / 2, fromV = D / 2 - CW / 2, fromZ = H + k * 0.1;
      const toU = s.u + SW / 2 - CW / 2, toV = s.v + D / 2 - CW / 2, toZ = s.z + H;
      g.box(
        lerp(fromU, toU, sep),
        lerp(fromV, toV, sep),
        lerp(fromZ, toZ, sep) + arc + bob(t, 2, 0.03, k),
        CW,
        CW,
        0.08,
        { mix: 1, edge: 0.3 },
      );
    }
  },
};

/** DevTinder — nodes connect over a floor; two of them match with a lemon arc. */
const NODES: [number, number, number][] = [
  [0.5, 0.6, 0.5],
  [2.6, 0.2, 0.7],
  [4.6, 0.9, 0.4],
  [1.2, 2.6, 0.6],
  [3.4, 2.2, 0.45],
  [5.2, 3.0, 0.75],
  [0.4, 4.4, 0.4],
  [2.8, 4.4, 0.65],
  [4.8, 4.8, 0.5],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4],
  [4, 5], [3, 6], [6, 7], [4, 7], [7, 8], [5, 8],
];
const MATCH: [number, number] = [3, 5];

const network: Scene = {
  period: 10,
  staticT: 7.4,
  bounds: { u0: 0.1, u1: 5.8, v0: -0.1, v1: 5.4, z0: 0, z1: 1.6 },
  draw(g, t) {
    const NS = 0.5;
    const reset = 1 - smoothstep(8.8, 9.8, t);
    const center = (i: number, z = 0.02): V3 => [NODES[i][0] + NS / 2, NODES[i][1] + NS / 2, z];

    EDGES.forEach(([a, b], e) => {
      const p = easeOutCubic((t - (0.3 + e * 0.32)) / 0.6) * reset;
      if (p <= 0.001) return;
      const A = center(a), B = center(b);
      const end: V3 = [lerp(A[0], B[0], p), lerp(A[1], B[1], p), A[2]];
      g.line([A, end], { alpha: 0.32, dash: [3, 3], offset: -t * 8 });
    });

    const matched = smoothstep(5.9, 6.3, t) * reset;
    const order = NODES.map((n, i) => ({ n, i })).sort(
      (x, y) => x.n[0] + x.n[1] - (y.n[0] + y.n[1]),
    );
    for (const { n, i } of order) {
      const isMatch = i === MATCH[0] || i === MATCH[1];
      const pop = isMatch ? Math.sin(Math.PI * clamp((t - 5.9) / 0.5)) * 0.3 : 0;
      g.box(n[0], n[1], 0, NS, NS, n[2] + bob(t, 5, 0.04, i) + pop, {
        lum: isMatch ? 0.24 : 0.17,
        mix: isMatch ? matched : 0,
      });
    }

    // lemon match arc
    const draw = easeOutCubic((t - 5.0) / 0.9) * reset;
    if (draw > 0.001) {
      const [a, b] = MATCH;
      const A = center(a, NODES[a][2] + 0.05);
      const B = center(b, NODES[b][2] + 0.05);
      const pts: V3[] = [];
      const N = 40;
      for (let i = 0; i <= Math.ceil(N * draw); i++) {
        const s = Math.min(i / N, draw);
        pts.push([lerp(A[0], B[0], s), lerp(A[1], B[1], s), lerp(A[2], B[2], s) + Math.sin(Math.PI * s) * 1.1]);
      }
      g.line(pts, { color: LEMON, alpha: 0.9, width: 1.6 });
    }
  },
};

/**
 * PG X-Ray — an 8 KB heap page: line pointers grow from the left, tuples drop in
 * from the right, then an UPDATE kills one version and a lemon HOT version lands.
 * Every change emits a WAL record that slides out along the front.
 */
const heap: Scene = {
  period: 10,
  staticT: 6.4,
  bounds: { u0: -0.2, u1: 7.4, v0: -0.1, v1: 2.6, z0: 0, z1: 2.2 },
  draw(g, t) {
    const reset = 1 - smoothstep(8.8, 9.6, t);
    const D = 1.5, TW = 0.72, step = 0.85, floorZ = 0.16;
    // page slab + header
    g.box(-0.1, 0, 0, 7.4, D, floorZ, { lum: 0.11 });
    g.box(0.05, 0.1, floorZ, 0.4, D - 0.2, 0.3, { lum: 0.24 });

    // events: 5 inserts, then 1 HOT update
    const at = [0.6, 1.3, 2.0, 2.7, 3.4, 4.8];
    const arrive = (i: number) => easeOutCubic((t - at[i]) / 0.55) * reset;

    // line pointers (one per tuple version)
    for (let i = 0; i < at.length; i++) {
      const a = arrive(i);
      if (a <= 0.01) continue;
      g.box(0.6 + i * 0.17, 0.15, floorZ, 0.11, D - 0.3, 0.42 * a, {
        lum: 0.32,
        mix: i === 5 ? a * 0.8 : 0,
      });
    }

    // tuples: newest at the low end, so draw left (newest) to right (oldest)
    const dead = smoothstep(at[5], at[5] + 0.5, t) * reset;
    for (let i = at.length - 1; i >= 0; i--) {
      const a = arrive(i);
      if (a <= 0.01) continue;
      const u = 7.2 - (i + 1) * step;
      const drop = (1 - a) * 1.6;
      const hot = i === 5;
      const old = i === 1;
      g.box(u, 0.1, floorZ + drop, TW, D - 0.2, 0.62, {
        lum: old ? lerp(0.36, 0.14, dead) : 0.36,
        mix: hot ? lerp(1, 0.55, smoothstep(at[5] + 0.6, at[5] + 2.2, t)) : 0,
        alpha: (old ? lerp(1, 0.55, dead) : 1) * clamp(a * 2),
        edge: old ? lerp(0.2, 0.08, dead) : 0.2,
      });
    }

    // HOT chain: dashed link from the old version to its successor
    if (dead > 0.02) {
      const from: V3 = [7.2 - 2 * step + TW / 2, D / 2, floorZ + 0.62 + 0.05];
      const to: V3 = [7.2 - 6 * step + TW / 2, D / 2, floorZ + 0.62 + 0.05];
      const mid: V3 = [(from[0] + to[0]) / 2, D / 2, 1.85];
      g.line([from, mid, to], { color: LEMON, alpha: 0.55 * dead, dash: [3, 4], offset: -t * 14 });
    }

    // WAL records sliding out along the front edge
    for (let i = 0; i < at.length; i++) {
      const k = (t - at[i]) / 3.2;
      if (k < 0 || k > 1) continue;
      const u = lerp(7.2 - (i + 1) * step, 7.0, easeOutCubic(k));
      g.box(u, 2.0, 0.02, 0.36, 0.36, 0.08, {
        lum: 0.3,
        mix: (i === 5 ? 1 : 0.6) * (1 - k),
        alpha: (1 - smoothstep(0.7, 1, k)) * reset,
      });
    }
  },
};

const SCENES: Record<IsoVariant, Scene> = { sheet, bridge, ink, judge, split, network, heap };

/* ------------------------------------------------------------------
   Component
   ------------------------------------------------------------------ */
export function IsoScene({ variant, className }: { variant: IsoVariant; className?: string }): JSX.Element {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const scene = SCENES[variant];
    const iso = new Iso(ctx);
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, dpr = 1;
    let time = reduce ? scene.staticT : 0;
    let raf = 0;
    let last = 0;
    let onScreen = false;

    const render = () => {
      if (W < 2 || H < 2) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      iso.fit(scene.bounds, W, H);
      iso.floor(scene.bounds, W, H);
      scene.draw(iso, time % scene.period);
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      render();
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(33, now - last) : 0;
      last = now;
      time += dt / 1000;
      render();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduce || raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => (onScreen && !document.hidden ? start() : stop());

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        sync();
      },
      { rootMargin: "80px" },
    );
    io.observe(wrap);
    document.addEventListener("visibilitychange", sync);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [variant]);

  return (
    <div ref={wrapRef} className={cn("relative h-full w-full", className)} aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}

export default IsoScene;
