/**
 * Fast look at an episode without rendering it.
 *   node scripts/stills.ts S1E01 every 3        a still every 3 seconds
 *   node scripts/stills.ts S1E01 at 1.2 14 33.5 chosen moments
 * Writes out/stills-NN.jpg sheets, with app-button areas shaded.
 */
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

process.chdir(new URL('..', import.meta.url).pathname);
const [id = 'S1E01', mode = 'every', ...rest] = process.argv.slice(2);
const local = process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium';
const browserExecutable = fs.existsSync(local) ? local : undefined;
const serveUrl = await bundle({entryPoint: `${process.cwd()}/src/index.ts`});
const browser = await openBrowser('chrome', {browserExecutable, chromeMode: 'chrome-for-testing'});
const inputProps = {};
const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: browser});
const total = composition.durationInFrames;
const times = mode === 'at' ? rest.map(Number) : Array.from({length: Math.ceil(total / composition.fps / Number(rest[0] ?? 3))}, (_, i) => i * Number(rest[0] ?? 3));
const dir = `out/.stills-${id}`;
fs.rmSync(dir, {recursive: true, force: true});
fs.mkdirSync(dir, {recursive: true});
let next = 0;
await Promise.all(Array.from({length: Number(process.env.JOBS ?? 2)}, async () => {
  while (next < times.length) {
    const i = next++;
    for (let k = 0; ; k++) {
      try { await renderStill({serveUrl, composition, inputProps, puppeteerInstance: browser, frame: Math.min(total - 1, Math.round(times[i] * composition.fps)), scale: 0.5, imageFormat: 'jpeg', jpegQuality: 90, logLevel: 'error', output: `${dir}/${String(i).padStart(3, '0')}.jpeg`}); break; } catch (e) { if (k === 2) throw new Error(`${times[i]}s: ${String(e).slice(0, 300)}`); }
    }
  }
}));
await browser.close({silent: true});
const zones = 'drawbox=x=0:y=768:w=540:h=192:color=0xff2d6f@0.22:t=fill,drawbox=x=459:y=0:w=81:h=768:color=0xff2d6f@0.22:t=fill';
for (const f of fs.readdirSync('out').filter((n) => n.startsWith(`stills-${id}-`))) fs.rmSync(`out/${f}`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-start_number', '0', '-i', `${dir}/%03d.jpeg`, '-vf', `${zones},scale=330:-1,tile=6x2:padding=5`, '-q:v', '3', `out/stills-${id}-%02d.jpg`]);
console.log(`${times.length} stills`);
process.exit(0);
