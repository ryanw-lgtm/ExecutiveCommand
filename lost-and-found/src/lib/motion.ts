export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
/** Slight overshoot, for poses and expressions that should feel snappy. */
export const easeBack = (t: number) => {
  const x = clamp(t) - 1;
  return 1 + 2.2 * x * x * x + 1.2 * x * x;
};

/** Deterministic 0..1 noise, so every render is identical. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Tree = number | {[k: string]: Tree};
/** Blend two objects of numbers with the same shape. */
export const mix = <T,>(a: T, b: T, t: number): T => {
  if (typeof a === 'number') return lerp(a, b as number, t) as T;
  const out: Record<string, Tree> = {};
  for (const k of Object.keys(a as object)) out[k] = mix((a as any)[k], (b as any)[k], t);
  return out as T;
};

export type Cue = {t: number; use: string; dur?: number};
/** Resolve a list of named cues against a preset library at time t (seconds). */
export const resolveCues = <T,>(cues: Cue[], presets: Record<string, T>, t: number, curve = ease): T => {
  const get = (n: string) => {
    if (!presets[n]) throw new Error(`Unknown preset "${n}". Known: ${Object.keys(presets).join(', ')}`);
    return presets[n];
  };
  let value = get(cues[0].use);
  for (const c of cues.slice(1)) {
    if (t < c.t) break;
    value = mix(value, get(c.use), curve((t - c.t) / (c.dur ?? 0.3)));
  }
  return value;
};

export type Impulse = {t: number; amp: number};
/** Hanging-on-a-string swing in degrees: a lazy idle plus decaying kicks. */
export const swing = (t: number, impulses: Impulse[], idle = 2.6, lag = 0) => {
  const u = t - lag;
  let a = idle * Math.sin(u * 2.1 + 0.6);
  for (const k of impulses) {
    const d = u - k.t;
    if (d > 0) a += k.amp * Math.exp(-1.7 * d) * Math.sin(5.4 * d);
  }
  return a;
};
