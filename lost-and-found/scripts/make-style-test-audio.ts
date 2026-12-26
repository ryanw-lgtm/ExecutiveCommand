/** Synthesises public/style-test.wav. Every clack is placed from the same flap timing the picture uses. */
import fs from 'node:fs';
import {flapCells} from '../src/lib/flap.ts';

const data = JSON.parse(fs.readFileSync(new URL('../episodes/style-test.json', import.meta.url), 'utf8'));
const SR = 48000, FPS = 30;
const out = new Float32Array(Math.round(data.duration * SR));
let seed = 11;
const noise = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;

const add = (t: number, dur: number, f: (u: number) => number) => {
  const s0 = Math.round(t * SR);
  for (let i = 0; i < dur * SR && s0 + i < out.length; i++) out[s0 + i] += f(i / SR);
};
/** A stiff card slapping a stop: short noise burst plus a woody knock. */
const clack = (t: number, gain: number, pitch: number) => {
  let lp = 0;
  add(t, 0.09, (u) => {
    lp += 0.45 * (noise() - lp);
    return gain * (lp * Math.exp(-u * 160) + 0.5 * Math.sin(6.283 * pitch * u) * Math.exp(-u * 75));
  });
};

// Wind against the window.
let a = 0, b = 0;
add(0, data.duration, (u) => {
  a += 0.02 * (noise() - a); b += 0.02 * (a - b);
  return b * (0.42 + 0.16 * Math.sin(u * 1.3)) * Math.min(1, u * 6, (data.duration - u) * 4);
});

const cells = flapCells(data.tag.initial, data.tag.changes, FPS);
let end = 0;
cells.forEach((c, i) => c.steps.forEach((s, k) => {
  const last = k === c.steps.length - 1;
  const t = (s.start + s.dur) / FPS;
  end = Math.max(end, t);
  clack(t, last ? 0.34 : 0.15, 620 + i * 70 + noise() * 60);
}));
// The last digit lands: a low thump and a cold ringing tail.
clack(end, 0.6, 340);
add(end, 1.6, (u) => 0.55 * Math.sin(6.283 * (52 * u + 1.6 * (1 - Math.exp(-u * 18)))) * Math.exp(-u * 5) * Math.min(1, u * 300));
add(end, 1.7, (u) => 0.035 * (Math.sin(6.283 * 311 * u) + 0.7 * Math.sin(6.283 * 329.6 * u)) * Math.min(1, u * 5) * Math.exp(-u * 1.9) * Math.min(1, (1.65 - u) * 6));

const pcm = Buffer.alloc(44 + out.length * 2);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + out.length * 2, 4); pcm.write('WAVEfmt ', 8);
pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(out.length * 2, 40);
out.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.tanh(v) * 32000), 44 + i * 2));
fs.writeFileSync(new URL('../public/style-test.wav', import.meta.url), pcm);
console.log(`last flap lands at ${end.toFixed(2)}s`);
