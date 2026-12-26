/** The sound bank. Every effect is synthesised; add(t, sec, fn) mixes fn(seconds) into the track. */
export type Add = (dur: number, f: (u: number) => number) => void;
const TAU = Math.PI * 2;
let seed = 11;
const noise = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
/** Low-passed noise source; k near 0 is a rumble, near 1 is a hiss. */
const lp = (k: number) => { let v = 0; return () => (v += k * (noise() - v)); };
const env = (u: number, a: number, d: number) => Math.min(1, u / a) * Math.exp(-u * d);
const sine = (f: number, u: number) => Math.sin(TAU * f * u);

export const bank: Record<string, (add: Add, dur: number) => void> = {
  clack: (add) => { const n = lp(0.45), f = 700 + noise() * 160; add(0.09, (u) => n() * Math.exp(-u * 160) + 0.5 * sine(f, u) * Math.exp(-u * 75)); },
  thump: (add) => add(1.2, (u) => 0.8 * Math.sin(TAU * (50 * u + 1.6 * (1 - Math.exp(-u * 18)))) * env(u, 0.004, 6)),
  thud: (add) => { const n = lp(0.15); add(0.5, (u) => (0.9 * Math.sin(TAU * (70 * u + 1.2 * (1 - Math.exp(-u * 30)))) + 1.6 * n() * Math.exp(-u * 30)) * env(u, 0.002, 12)); },
  squelch: (add) => { const n = lp(0.3); add(0.35, (u) => 1.1 * n() * Math.sin(TAU * (9 + u * 40) * u) * env(u, 0.02, 11)); },
  drip: (add) => add(0.25, (u) => 0.3 * Math.sin(TAU * (900 * u + 1500 * u * u)) * env(u, 0.002, 26)),
  paper: (add) => { const n = lp(0.7), m = lp(0.02); add(0.28, (u) => 0.55 * (n() - m()) * (0.5 + 0.5 * Math.abs(Math.sin(u * 60))) * env(u, 0.02, 12)); },
  tick: (add) => add(0.06, (u) => 0.4 * sine(2300, u) * env(u, 0.0005, 95)),
  tock: (add) => add(0.07, (u) => 0.4 * sine(1650, u) * env(u, 0.0005, 80)),
  step: (add) => { const n = lp(0.25); add(0.16, (u) => 0.9 * n() * env(u, 0.006, 26) * (0.7 + 0.3 * noise())); },
  door: (add) => {
    const n = lp(0.4); add(0.12, (u) => 0.8 * n() * env(u, 0.002, 30));
    add(0.5, (u) => 0.09 * Math.sin(TAU * (210 * u + 14 * Math.sin(u * 23))) * Math.sin((Math.PI * u) / 0.5));
    for (const [f, d] of [[1568, 0], [1976, 0.13]]) add(1.4, (u) => (u < d ? 0 : 0.13 * sine(f, u - d) * env(u - d, 0.002, 4)));
  },
  hail: (add, dur) => { for (let i = 0; i < 30; i++) { const d = ((i + 1) / 31) ** 0.7 * dur, n = lp(0.35); add(dur + 0.4, (u) => (u < d || u > d + 0.3 ? 0 : 0.75 * n() * Math.exp(-(u - d) * 38) + 0.35 * sine(88, u - d) * Math.exp(-(u - d) * 24))); } },
  engine: (add, dur) => { const n = lp(0.06); add(dur, (u) => (0.16 * Math.tanh(2 * sine(41, u) + sine(82.6, u)) + 0.35 * n()) * Math.min(1, u * 3, (dur - u) * 3)); },
  passby: (add) => { const n = lp(0.12); add(2.2, (u) => { const k = Math.exp(-(((u - 0.8) / 0.38) ** 2)); return k * (1.5 * n() + 0.3 * Math.sin(TAU * ((u < 0.8 ? 96 : 74) * u))); }); },
  horn: (add) => add(0.9, (u) => 0.13 * (Math.tanh(3 * sine(311, u)) + Math.tanh(3 * sine(370, u))) * Math.min(1, u * 30, (0.9 - u) * 12)),
  brakes: (add) => add(1.1, (u) => 0.06 * Math.sin(TAU * (1900 * u - 250 * u * u) + 3 * sine(31, u)) * Math.min(1, u * 14, (1.1 - u) * 5)),
  switch: (add) => { const n = lp(0.5); add(0.6, (u) => 1.4 * n() * env(u, 0.001, 60) + 0.6 * sine(64, u) * env(u, 0.002, 14)); },
  power: (add) => add(1.1, (u) => 0.16 * Math.sin(TAU * (130 * u - 52 * u * u)) * env(u, 0.004, 3)),
  bark: (add) => { const n = lp(0.3); for (const d of [0, 0.24]) add(0.6, (u) => { const v = u - d; return v < 0 ? 0 : (0.45 * Math.tanh(3 * Math.sin(TAU * (330 * v + 260 * v * v - 900 * v ** 3))) + 0.8 * n()) * env(v, 0.008, 19); }); },
  growl: (add, dur) => { const n = lp(0.1); add(dur, (u) => 0.5 * (n() + 0.35 * Math.tanh(3 * sine(72, u))) * (0.55 + 0.45 * sine(27, u)) * Math.min(1, u * 5, (dur - u) * 5)); },
  whine: (add) => add(0.9, (u) => 0.08 * Math.sin(TAU * (760 * u + 130 * u * u - 240 * u ** 3)) * Math.sin((Math.PI * u) / 0.9)),
  paws: (add) => { for (let i = 0; i < 9; i++) { const n = lp(0.6); add(2, (u) => (u < i * 0.13 ? 0 : 0.28 * n() * Math.exp(-(u - i * 0.13) * 70))); } },
  whistle: (add) => add(0.8, (u) => 0.13 * Math.sin(TAU * (u < 0.35 ? 1500 * u + 700 * u * u : 2350 * u - 380)) * Math.min(1, u * 20, Math.abs(u - 0.36) * 30, (0.8 - u) * 9)),
  creak: (add) => { const n = lp(0.2); add(1.3, (u) => 0.32 * Math.tanh(4 * Math.sin(TAU * (88 * u + 9 * Math.sin(u * 7)))) * Math.abs(sine(13 + u * 9, u)) ** 5 * Math.sin((Math.PI * u) / 1.3) + 0.2 * n() * Math.sin((Math.PI * u) / 1.3)); },
  crash: (add) => { const n = lp(0.14), h = lp(0.6); add(2, (u) => (2.2 * n() * Math.exp(-u * 3.4) + 0.5 * h() * Math.exp(-u * 7) + 0.9 * sine(46, u) * Math.exp(-u * 5)) * Math.min(1, u * 300)); },
  hiss: (add, dur) => { const n = lp(0.85), m = lp(0.2); add(dur, (u) => 0.13 * (n() - m()) * (0.8 + 0.2 * sine(3.1, u)) * Math.min(1, u * 8, (dur - u) * 6)); },
  scribble: (add, dur) => { const n = lp(0.75), m = lp(0.15); add(dur, (u) => 0.42 * (n() - m()) * Math.max(0, sine(5.3, u) + 0.35 * sine(8.7, u)) * Math.min(1, u * 20, (dur - u) * 12)); },
  jingle: (add) => { for (let i = 0; i < 7; i++) { const f = 2600 + noise() * 1100, d = i * 0.055 + noise() * 0.02 + 0.02; add(0.9, (u) => (u < d ? 0 : 0.075 * (sine(f, u) + 0.6 * sine(f * 1.51, u)) * Math.exp(-(u - d) * 15))); } },
  water: (add, dur) => { const n = lp(0.5), m = lp(0.08); add(dur, (u) => 0.2 * (n() - m()) * (0.7 + 0.3 * sine(6, u) * sine(1.7, u)) * Math.min(1, u * 5, (dur - u) * 4)); },
  gust: (add) => { const a = lp(0.05), b = lp(0.05); add(2.2, (u) => 1.6 * (a() + b()) * Math.sin(Math.min(1, u / 0.5) * 1.57) * Math.exp(-Math.max(0, u - 0.5) * 2)); },
  freeze: (add) => { const n = lp(0.6); add(0.7, (u) => (0.3 * n() + 0.18 * Math.sin(TAU * (420 * u - 210 * u * u))) * env(u, 0.004, 7)); },
  riser: (add, dur) => add(dur, (u) => 0.1 * (u / dur) ** 1.6 * (Math.sin(TAU * (98 * u + (24 * u * u) / dur)) + 0.6 * Math.sin(TAU * (147 * u + (36 * u * u) / dur)))),
  buzz: (add, dur) => add(dur, (u) => 0.05 * (Math.tanh(4 * sine(120, u)) + 0.4 * sine(240, u)) * (0.85 + 0.15 * sine(7, u)) * Math.min(1, u * 40, (dur - u) * 60)),
  pop: (add) => { const n = lp(0.8); add(0.2, (u) => 0.8 * n() * env(u, 0.001, 45)); add(0.5, (u) => 0.22 * Math.sin(TAU * (240 * u - 210 * u * u)) * env(u, 0.004, 9)); },
  chime: (add) => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => add(2.2, (u) => (u < i * 0.07 ? 0 : 0.11 * (sine(f, u - i * 0.07) + 0.3 * sine(f * 2.01, u - i * 0.07)) * env(u - i * 0.07, 0.004, 2.6)))),
  shimmer: (add) => { for (let i = 0; i < 16; i++) { const f = 1300 + 1500 * (i / 16) + noise() * 120, d = i * 0.06; add(1.6, (u) => (u < d ? 0 : 0.03 * sine(f, u - d) * env(u - d, 0.01, 6))); } },
  toll: (add) => { bank.thump(add, 0); add(2, (u) => 0.055 * (sine(311, u) + 0.7 * sine(329.6, u) + 0.5 * sine(155.5, u)) * env(u, 0.05, 1.8)); },
  ring: (add, dur) => add(dur, (u) => { const r = 9 + 26 * (u / dur) ** 2; return 0.13 * (sine(3150, u) + 0.6 * sine(4870, u)) * Math.abs(Math.sin(r * u)) ** 6 * Math.exp(-u * 0.9) * Math.min(1, (dur - u) * 8); }),
  glint: (add) => add(0.9, (u) => 0.09 * (sine(2093, u) + 0.5 * sine(3136, u)) * env(u, 0.004, 5.5)),
  wind: (add, dur) => { const a = lp(0.02), b = lp(0.03); let v = 0; add(dur, (u) => { v += 0.03 * (a() + b() - v); return v * (0.75 + 0.3 * Math.sin(u * 0.7) + 0.2 * Math.sin(u * 1.9)) * Math.min(1, u * 3, (dur - u) * 2); }); },
};
