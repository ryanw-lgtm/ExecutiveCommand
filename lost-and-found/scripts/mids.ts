/** node scripts/mids.ts s1e03: stills just after the start and just before the end of every shot. */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {buildTimeline} from '../src/lib/timeline.ts';
process.chdir(new URL('..', import.meta.url).pathname);
const id = process.argv[2];
const read = (f: string) => JSON.parse(fs.readFileSync(`episodes/generated/${f}.json`, 'utf8'));
const {shots, duration} = buildTimeline(read(id), read(`${id}.voice`), 30);
const at = shots.flatMap((s: any, i: number) => {
  const end = (shots[i + 1]?.from ?? duration) - 0.12;
  return end - s.from < 2.2 ? [end] : [s.from + Math.min(0.9, (end - s.from) * 0.3), end];
}).map((t: number) => t.toFixed(2));
console.log(at.map((t: string, i: number) => `${i}:${t}`).join(' '));
execFileSync('node', ['scripts/stills.ts', id.toUpperCase(), 'at', ...at], {stdio: ['ignore', 'ignore', 'inherit']});
