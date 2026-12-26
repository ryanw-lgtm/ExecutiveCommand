/** node scripts/make-voices.ts s1e01: speaks every line that has changed since last time. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import {LEVEL_RATE} from '../src/lib/timeline.ts';
import type {Line, VoiceBook} from '../src/lib/timeline.ts';
import {engines} from './voice/engines.ts';
import type {VoiceJob} from './voice/engines.ts';
import {readWav} from './wav.ts';

process.chdir(new URL('..', import.meta.url).pathname);
const ep = process.argv[2] ?? 's1e01';
const episode = JSON.parse(fs.readFileSync(`episodes/${ep}.json`, 'utf8'));
const cast = JSON.parse(fs.readFileSync('episodes/cast.json', 'utf8'));
const bookFile = `episodes/generated/${ep}.voice.json`;
const old: Record<string, any> = fs.existsSync(bookFile) ? JSON.parse(fs.readFileSync(bookFile, 'utf8')) : {};
fs.mkdirSync(`public/voice/${ep}`, {recursive: true});

const book: VoiceBook & Record<string, any> = {};
const todo: Record<string, VoiceJob[]> = {};
const lines: Line[] = episode.shots.flatMap((s: any) => s.lines ?? []);
for (const l of lines) {
  const c = {...cast[l.speaker], ...(l as any).voice};
  if (!c.engine) throw new Error(`${l.speaker} is not in episodes/cast.json`);
  const say: string | undefined = (l as any).say;
  const rec = `recordings/${l.id}.wav`;
  const stamp = c.engine === 'recording' && fs.existsSync(rec) ? fs.statSync(rec).mtimeMs : 0;
  const key = crypto.createHash('sha1').update(JSON.stringify([l.text, c, stamp, ...(say ? [say] : [])])).digest('hex').slice(0, 12);
  const file = `voice/${ep}/${l.id}.wav`;
  if (old[l.id]?.key === key && fs.existsSync(`public/${file}`)) book[l.id] = old[l.id];
  else {
    (todo[c.engine] ??= []).push({id: l.id, text: l.text, say, out: `public/${file}`, voice: c.voice, speed: c.speed ?? 1});
    book[l.id] = {key, file} as any;
  }
}
for (const [name, jobs] of Object.entries(todo)) {
  if (!engines[name]) throw new Error(`Unknown voice engine "${name}"`);
  const words = engines[name](jobs);
  for (const j of jobs) {
    const {rate, data} = readWav(j.out);
    const hop = rate / LEVEL_RATE;
    const rms = Array.from({length: Math.ceil(data.length / hop)}, (_, i) => {
      const s = data.subarray(Math.floor(i * hop), Math.floor((i + 1) * hop));
      return Math.sqrt(s.reduce((a, v) => a + v * v, 0) / Math.max(1, s.length));
    });
    const peak = Math.max(...rms);
    Object.assign(book[j.id], {dur: +(data.length / rate).toFixed(3), words: words[j.id], levels: rms.map((v) => +(v / peak).toFixed(2))});
  }
}
fs.writeFileSync(bookFile, JSON.stringify(book));
const n = Object.values(todo).flat().length;
console.log(`${n} lines spoken, ${lines.length - n} unchanged, ${lines.reduce((a, l) => a + book[l.id].dur, 0).toFixed(1)}s of speech`);
