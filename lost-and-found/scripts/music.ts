/** An original score, played by a synthesised felt piano, low strings and a glassy bell. Each shot names a mood. */
const TAU = Math.PI * 2;
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
type Mood = {bpm: number; chords: number[][]; tune: (number | null)[]; pad: number; piano: number; pulse?: number};
// D minor throughout, so any mood can follow any other.
const MOODS: Record<string, Mood> = {
  calm: {bpm: 76, chords: [[38, 57, 62, 65], [34, 58, 62, 65], [41, 57, 60, 65], [36, 55, 60, 64]], tune: [74, null, 77, 76, null, 72, null, 69], pad: 0.5, piano: 1},
  odd: {bpm: 88, chords: [[38, 57, 62, 65], [37, 57, 61, 64], [38, 57, 62, 65], [33, 55, 61, 64]], tune: [69, 74, null, 73, null, 74, 69, null], pad: 0.35, piano: 0.9, pulse: 0.5},
  tense: {bpm: 104, chords: [[38, 50, 57, 62], [38, 51, 57, 63], [38, 50, 58, 62], [37, 49, 57, 61]], tune: [null, null, 62, null, null, null, 63, null], pad: 0.8, piano: 0.55, pulse: 1},
  hold: {bpm: 104, chords: [[38, 45, 51]], tune: [], pad: 1.1, piano: 0, pulse: 0.8},
  lift: {bpm: 76, chords: [[41, 57, 60, 65], [36, 55, 60, 64], [38, 57, 62, 65], [34, 58, 62, 65]], tune: [77, 81, null, 79, 77, null, 76, 77], pad: 0.8, piano: 1.1},
  sad: {bpm: 60, chords: [[38, 57, 62, 65], [34, 58, 62, 65], [31, 55, 58, 62], [33, 55, 57, 61]], tune: [77, null, null, 76, 74, null, null, null], pad: 0.7, piano: 0.8},
  dread: {bpm: 60, chords: [[26, 38, 45], [26, 39, 45]], tune: [null, null, null, null, 81, null, 80, null], pad: 1.2, piano: 0.45},
};
export const score = (shots: {from: number; dur: number; music?: string}[], total: number, SR: number): Float32Array => {
  const out = new Float32Array(Math.round(total * SR));
  const add = (at: number, dur: number, f: (u: number) => number) => {
    const s0 = Math.round(at * SR);
    for (let i = Math.max(0, -s0); i < dur * SR && s0 + i < out.length; i++) out[s0 + i] += f(i / SR);
  };
  const piano = (at: number, m: number, g: number) => { const f = hz(m); add(at, 2.6, (u) => { const e = Math.min(1, u / 0.006) * Math.exp(-u * (1.5 + m / 60)); return g * e * (Math.sin(TAU * f * u) + 0.42 * Math.exp(-u * 3) * Math.sin(TAU * 2.001 * f * u) + 0.16 * Math.exp(-u * 6) * Math.sin(TAU * 3.004 * f * u)); }); };
  // Join neighbouring shots that share a mood.
  const parts: {from: number; to: number; mood: string}[] = [];
  let mood = 'calm';
  for (const s of shots) { mood = s.music ?? mood; const p = parts.at(-1); if (p && p.mood === mood) p.to = s.from + s.dur; else parts.push({from: s.from, to: s.from + s.dur, mood}); }
  for (const p of parts) {
    if (p.mood === 'none') continue;
    const m = MOODS[p.mood];
    if (!m) throw new Error(`Unknown music "${p.mood}". Known: none, ${Object.keys(MOODS).join(', ')}`);
    const beat = 60 / m.bpm, bar = beat * 4;
    for (let b = 0, t = p.from; t < p.to - 0.2; b++, t += bar) {
      const c = m.chords[b % m.chords.length];
      const len = Math.min(bar, p.to - t);
      c.forEach((n, i) => { const f = hz(n + (i ? 0 : 0)); const d = 1 + (i - 1) * 0.0016; add(t - 0.15, len + 0.55, (u) => { const e = Math.min(1, u / 0.5) * Math.min(1, (len + 0.55 - u) / 0.55); return m.pad * 0.021 * e * (Math.sin(TAU * f * u) + Math.sin(TAU * f * d * 1.003 * u) * 0.8 + 0.3 * Math.sin(TAU * 2 * f * u + Math.sin(u * 3)) + 0.12 * Math.sin(TAU * 3 * f * u)); }); });
      for (let q = 0; q < 8; q++) {
        const at = t + q * beat * 0.5;
        if (at > p.to - 0.12) break;
        const n = m.tune[(q + (b % 2) * 0) % 8];
        if (m.piano && c.length > 2) piano(at, c[1 + ((q * 2) % (c.length - 1))] + (q % 2 ? 0 : 0), 0.026 * m.piano * (q % 4 ? 0.7 : 1));
        if (n && b % 2 === 0) piano(at, n, 0.045 * m.piano);
        if (n && b % 2 === 1 && q % 3 === 0) piano(at, n - 5 + (c[0] % 2), 0.03 * m.piano);
        if (m.pulse) add(at, 0.2, (u) => 0.1 * m.pulse! * (q % 2 ? 0.45 : 1) * Math.sin(TAU * (54 * u + 0.5 * (1 - Math.exp(-u * 30)))) * Math.exp(-u * 20));
      }
    }
  }
  // A small room.
  for (const [d, g] of [[0.031, 0.3], [0.047, 0.26], [0.073, 0.2], [0.113, 0.16]]) { const k = Math.round(d * SR); for (let i = k; i < out.length; i++) out[i] += out[i - k] * g * 0.6; }
  return out;
};
