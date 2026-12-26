/**
 * node scripts/build-episodes.ts [s1e02 ...]: turns episodes/*.ts into the plain data the renderer reads.
 * Words come from scripts/<id>.md. Shorthand in the episode files:
 *   lines: ['a1', 'a2+0.4']                         0.4 s pause before a2
 *   camera: [[t, x, y, zoom], ...]
 *   actors: [['june', x, y, {pose: 'rest' | [[t, 'use', dur?]], face: same, scale, tag: [...], ...}]]
 *   tag: ['5', 'HOURS', {at, to: '29,000', unit: 'DAYS', spin}, ...]   unit flips first, then the number rolls
 *   props: [['boot', x, y, {...}]]   sounds: [[t, 'use', gain?, dur?]]   door, lights, heat...: [[t, value, dur?]]
 */
import fs from 'node:fs';
import {buildTimeline} from '../src/lib/timeline.ts';
import {readScript} from './script.ts';

process.chdir(new URL('..', import.meta.url).pathname);
type Time = number | string;
export const plus = (t: Time, d: number): Time => {
  if (typeof t === 'number') return +(t + d).toFixed(3);
  const m = t.match(/^(.*?)([+-]\d*\.?\d+)?$/)!;
  const v = +(Number(m[2] ?? 0) + d).toFixed(3);
  return `${m[1]}${v < 0 ? v : `+${v}`}`;
};
const cues = (v: any) => (typeof v === 'string' ? [{t: 0, use: v}] : v.map(([t, use, dur]: any) => ({t, use, ...(dur && {dur})})));
const tag = ([initial, unit, ...rest]: any[]) => {
  const out: any = {initial, unit, changes: [], unitChanges: [], impulses: []};
  for (const c of rest) {
    if (c.to !== undefined) {
      const roll = c.unit !== undefined && c.unit !== unit ? plus(c.at, 0.4) : c.at;
      if (c.unit !== undefined) { out.unitChanges.push({at: c.at, to: c.unit}); unit = c.unit; }
      out.changes.push({at: roll, to: c.to, spin: c.spin ?? 1.3});
      out.impulses.push({t: c.at, amp: 5}, {t: plus(roll, c.spin ?? 1.3), amp: 9});
    }
    if (c.kick) out.impulses.push({t: c.kick, amp: c.amp ?? 9});
    if (c.appear !== undefined) { out.appearAt = c.appear; out.impulses.push({t: c.appear, amp: 9}); }
    if (c.until !== undefined) out.until = c.until;
  }
  return out;
};
const value = (v: any) => v.map(([t, x, dur]: any) => ({t, v: x, ...(dur && {dur})}));
const compile = (s: any, words: Record<string, any>): any => {
  const out = {...s};
  if (s.lines) out.lines = s.lines.map((r: string) => {
    const [id, gap] = r.split('+');
    if (!words[id]) throw new Error(`Shot ${s.id}: no line "${id}" in the script`);
    used.add(id);
    return {...words[id], ...(gap && {gap: Number(gap)})};
  });
  if (s.camera) out.camera = s.camera.map(([t, x, y, zoom]: any) => ({t, x, y, zoom}));
  if (s.actors) out.actors = s.actors.map(([who, x, y, o = {}]: any) => {
    const {pose = 'rest', face = 'blank', looks, tag: g, walk, holdR, holdL, ...rest} = o;
    const hold = (h: any) => (Array.isArray(h) ? h.map(([t, use]: any) => ({t, use})) : h);
    return {who, x, y, ...rest, poses: cues(pose), expressions: cues(face), ...(looks && {looks: cues(looks)}), ...(g && {tag: tag(g)}), ...(walk && {walk: {from: walk[0], t: walk[1], dur: walk[2], ...(walk[3] && {wait: true})}}), ...(holdR && {holdR: hold(holdR)}), ...(holdL && {holdL: hold(holdL)})};
  });
  if (s.props) out.props = s.props.map(([use, x, y, o = {}]: any) => ({use, x, y, ...o, ...(o.keys && {keys: o.keys.map(([t, k, dur]: any) => ({t, ...k, ...(dur && {dur})}))}), ...(o.throws && {throws: value(o.throws)}), ...(o.grips && {grips: value(o.grips)})}));
  if (s.sounds) out.sounds = s.sounds.map(([t, use, gain, dur]: any) => ({t, use, ...(gain !== undefined && {gain}), ...(dur && {dur})}));
  if (s.door) out.door = s.door.map(([t, open]: any) => ({t, open}));
  for (const k of ['lights', 'heat', 'fumes', 'staff', 'dawn', 'near']) if (s[k]) out[k] = value(s[k]);
  for (const k of ['board', 'signal']) if (s[k]) out[k] = cues(s[k]);
  if (s.dellInside) out.dellInside = {poses: cues(s.dellInside.pose), expressions: cues(s.dellInside.face)};
  if (s.bus) out.bus = {...s.bus, ...(s.bus.keys && {keys: s.bus.keys.map(([t, x, dur]: any) => ({t, x, dur}))}), ...(s.bus.door && {door: value(s.bus.door)})};
  for (const k of ['top', 'bottom']) if (s[k]) out[k] = compile(s[k], words);
  return out;
};

const used = new Set<string>();
const only = process.argv.slice(2);
const ids = fs.readdirSync('episodes').filter((f) => /^s\de\d\d\.ts$/.test(f)).map((f) => f.slice(0, -3)).sort();
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  used.clear();
  const src = (await import(`../episodes/${id}.ts`)).default;
  const words = readScript(id);
  const ep = {...src, id, shots: src.shots.map((s: any) => compile(s, words))};
  const missed = Object.keys(words).filter((w) => !used.has(w));
  if (missed.length) throw new Error(`${id}: script lines never used: ${missed.join(', ')}`);
  fs.writeFileSync(`episodes/generated/${id}.json`, JSON.stringify(ep));
  const v = `episodes/generated/${id}.voice.json`;
  // GUESS=1: made-up timings for lines not recorded yet, so the pictures can be checked. make-voices replaces them.
  if (process.env.GUESS && !fs.existsSync(v)) fs.writeFileSync(v, JSON.stringify(Object.fromEntries(Object.entries(words).map(([w, l]: any) => {
    let at = 0;
    const list = l.text.split(/\s+/).map((x: string) => { const start = at; at += 0.12 + x.length * 0.045 + (/[.?!]$/.test(x) ? 0.3 : 0); return {w: x, start: +start.toFixed(2), end: +at.toFixed(2)}; });
    return [w, {key: 'guess', file: '', dur: +at.toFixed(2), words: list, levels: Array.from({length: Math.ceil(at * 30)}, (_, i) => 0.4 + 0.4 * Math.sin(i))}];
  }))));
  if (fs.existsSync(v)) {
    const {shots, duration} = buildTimeline(ep, JSON.parse(fs.readFileSync(v, 'utf8')), 30);
    console.log(`${id}: ${duration.toFixed(1)}s   ${shots.map((s: any) => `${s.id}@${s.from.toFixed(1)}`).join(' ')}`);
  }
}
const ready = ids.filter((id) => fs.existsSync(`episodes/generated/${id}.json`) && fs.existsSync(`episodes/generated/${id}.voice.json`));
fs.writeFileSync('episodes/generated/index.ts', `${ready.map((id) => `import ${id} from './${id}.json';\nimport ${id}v from './${id}.voice.json';`).join('\n')}\n\nexport const EPISODES: Record<string, {episode: any; voice: any}> = {${ready.map((id) => `${id}: {episode: ${id}, voice: ${id}v}`).join(', ')}};\n`);
