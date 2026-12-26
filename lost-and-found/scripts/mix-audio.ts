/** node scripts/mix-audio.ts s1e01: voices + effects + automatic flap clacks, into public/<id>.wav */
import cp, {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {flapCells} from '../src/lib/flap.ts';
import {buildTimeline} from '../src/lib/timeline.ts';
import {score} from './music.ts';
import {bank} from './sfx.ts';
import {readWav, writeWav} from './wav.ts';

process.chdir(new URL('..', import.meta.url).pathname);
const ep = process.argv[2] ?? 's1e01';
const json = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const episode = json(`episodes/generated/${ep}.json`);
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
  for (const a of [...(s.actors ?? []), ...((s as any).top?.actors ?? []), ...((s as any).bottom?.actors ?? [])]) {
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
const music = score(shots as any, duration, SR);
// Duck effects and music while someone is speaking.
let level = 0;
const out = voice.map((v, i) => {
  const a = Math.abs(v);
  level += (a > level ? 0.004 : 0.00006) * (a - level);
  const duck = Math.min(1, level * 9);
  return 0.82 * Math.tanh(1.9 * v + 1.9 * fx[i] * (1 - 0.55 * duck) + 1.9 * music[i] * (1 - 0.5 * duck));
});
// Master to -14 LUFS with peaks under -1 dB.
const raw = `public/${ep}.raw.wav`, final = `public/${ep}.wav`;
writeWav(raw, out, SR);
const lufs = (f: string) => {
  const {spawnSync} = cp;
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
  return {i: Number(e.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)![1]), peak: Number([...e.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].at(-1)![1])};
};
let gain = -14 - lufs(raw).i;
for (let k = 0; k < 4; k++) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `volume=${gain}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=false,aresample=48000`, '-c:a', 'pcm_s16le', final]);
  const off = -14 - lufs(final).i;
  if (Math.abs(off) < 0.2) break;
  gain += off;
}
fs.rmSync(raw);
const m = lufs(final);
console.log(`loudness ${m.i} LUFS, peak ${m.peak} dBTP`);
console.log(`${ep}: ${duration.toFixed(1)}s`);
for (const s of shots) console.log(`  ${s.id.padEnd(4)} ${s.from.toFixed(2).padStart(6)}  ${s.dur.toFixed(2)}`);
