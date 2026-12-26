/** node scripts/mix-audio.ts s1e01: voices + effects + automatic flap clacks, into public/<id>.wav */
import fs from 'node:fs';
import {flapCells} from '../src/lib/flap.ts';
import {buildTimeline} from '../src/lib/timeline.ts';
import {bank} from './sfx.ts';
import {readWav, writeWav} from './wav.ts';

process.chdir(new URL('..', import.meta.url).pathname);
const ep = process.argv[2] ?? 's1e01';
const json = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const episode = json(`episodes/${ep}.json`);
const {shots, duration} = buildTimeline(episode, json(`episodes/generated/${ep}.voice.json`), 30);
const SR = 48000;
const voice = new Float32Array(Math.round(duration * SR));
const fx = new Float32Array(voice.length);

const play = (name: string, at: number, gain = 1, dur = 1) => {
  if (!bank[name]) throw new Error(`Unknown sound "${name}". Known: ${Object.keys(bank).join(', ')}`);
  bank[name]((len, f) => {
    const s0 = Math.round(at * SR);
    for (let i = 0; i < len * SR && s0 + i < fx.length; i++) if (s0 + i >= 0) fx[s0 + i] += gain * f(i / SR);
  }, dur);
};

if (episode.ambience) play(episode.ambience, 0, 0.9, duration);
for (const s of shots) {
  for (const c of s.sounds) play(c.use, s.from + c.t, c.gain, c.dur);
  for (const a of s.actors ?? []) {
    if (!a.tag?.changes) continue;
    for (const cell of flapCells(a.tag.initial, a.tag.changes, 30))
      cell.steps.forEach((st, k) => play('clack', s.from + (st.start + st.dur) / 30, k === cell.steps.length - 1 ? 0.4 : 0.17));
  }
  for (const l of s.lines) {
    const {rate, data} = readWav(`public/${l.clip.file}`);
    const s0 = Math.round((s.from + l.start) * SR);
    const n = Math.floor((data.length * SR) / rate) - 2;
    for (let i = 0; i < n && s0 + i < voice.length; i++) {
      const p = (i * rate) / SR, k = Math.floor(p);
      voice[s0 + i] += data[k] + (data[k + 1] - data[k]) * (p - k);
    }
  }
}
// Duck effects while someone is speaking.
let level = 0;
const out = voice.map((v, i) => {
  const a = Math.abs(v);
  level += (a > level ? 0.004 : 0.00006) * (a - level);
  return 0.92 * Math.tanh(1.9 * v + 1.9 * fx[i] * (1 - 0.55 * Math.min(1, level * 9)));
});
writeWav(`public/${ep}.wav`, out, SR);
console.log(`${ep}: ${duration.toFixed(1)}s`);
for (const s of shots) console.log(`  ${s.id.padEnd(4)} ${s.from.toFixed(2).padStart(6)}  ${s.dur.toFixed(2)}`);
