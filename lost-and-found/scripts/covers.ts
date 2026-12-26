/** node scripts/covers.ts [s1e01 ...]: out/covers/<id>.jpg, 1080x1920. The hook sits inside the part a profile grid shows. */
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import {buildTimeline} from '../src/lib/timeline.ts';

process.chdir(new URL('..', import.meta.url).pathname);
/** Shot, seconds into it, words. */
const COVERS: Record<string, [string, number, string]> = {
  s1e01: ['1a', 2.6, 'SHE HAS 5 HOURS'],
  s1e02: ['7', 3.8, 'DO I TELL HIM?'],
  s1e03: ['1', 2.4, "HE CAN'T HEAR ME"],
  s1e04: ['1', 1.9, 'YOU DIE TONIGHT'],
  s1e05: ['1', 3.45, "WHERE'S MY NUMBER?"],
  s1e06: ['7', 0.8, 'EVERYBODY OFF'],
  s1e07: ['3', 1.0, 'STAY OFF THE TRAIL'],
  s1e08: ['1', 0.8, "IT'S STILL HOT"],
  s1e09: ['1', 2.4, 'SHE HAS 9 MINUTES'],
  s1e10: ['5c', 1.5, 'ONE HOUR LEFT'],
};
const read = (f: string) => JSON.parse(fs.readFileSync(`episodes/generated/${f}.json`, 'utf8'));
const local = process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium';
const serveUrl = await bundle({entryPoint: `${process.cwd()}/src/index.ts`});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable: fs.existsSync(local) ? local : undefined, chromeMode: 'chrome-for-testing'});
fs.mkdirSync('out/covers', {recursive: true});
for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(COVERS)) {
  const [shotId, dt, cover] = COVERS[id];
  const inputProps = {cover};
  const composition = await selectComposition({serveUrl, id: id.toUpperCase(), inputProps, puppeteerInstance});
  const shot = buildTimeline(read(id), read(`${id}.voice`), 30).shots.find((s: any) => s.id === shotId)!;
  await renderStill({serveUrl, composition, inputProps, puppeteerInstance, frame: Math.round((shot.from + dt) * 30), imageFormat: 'jpeg', jpegQuality: 95, logLevel: 'error', output: `out/covers/${id}.jpg`});
}
await puppeteerInstance.close({silent: true});
process.exit(0);
