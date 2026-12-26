/** node scripts/render-video.ts S1E01 out/x.mp4 [scale] [crf]: picture only, in pieces, retrying any piece that crashes. */
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

process.chdir(new URL('..', import.meta.url).pathname);
const [id, out, scale = '1', crf = '18'] = process.argv.slice(2);
const local = process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium';
const common = {browserExecutable: fs.existsSync(local) ? local : undefined, chromeMode: 'chrome-for-testing' as const, logLevel: 'error' as const};
const dir = `out/.parts-${id}`;
// RESUME=1 keeps the pieces a stopped render already finished. Only safe when nothing in the episode changed since.
if (!process.env.RESUME) fs.rmSync(dir, {recursive: true, force: true});
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: `${process.cwd()}/src/index.ts`, outDir: `${process.cwd()}/${dir}/bundle`});
const composition = await selectComposition({serveUrl, id, inputProps: {}, ...common});
const total = composition.durationInFrames;
const SIZE = 120;
const parts = Array.from({length: Math.ceil(total / SIZE)}, (_, i) => [i * SIZE, Math.min(total, (i + 1) * SIZE) - 1] as [number, number]);
const files: string[] = [];
// ONLY=8 renders just that piece and leaves it in the parts folder, for scripts/patch.sh.
const only = process.env.ONLY;
for (const [i, frameRange] of parts.entries()) {
  if (only && i !== Number(only)) continue;
  const file = `${dir}/${String(i).padStart(3, '0')}.mp4`;
  for (let attempt = 1; !(process.env.RESUME && fs.existsSync(file)); attempt++) {
    try {
      await renderMedia({serveUrl, composition, inputProps: {}, codec: 'h264', crf: Number(crf), scale: Number(scale), muted: true, frameRange, outputLocation: file, concurrency: attempt > 2 ? 1 : Number(process.env.JOBS ?? 2), imageFormat: 'jpeg', jpegQuality: 94, x264Preset: 'medium', ...common});
      break;
    } catch (e) {
      console.log(`part ${i} attempt ${attempt}: ${String(e).split('\n')[0]}`);
      if (attempt === 5) throw e;
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
  files.push(file);
}
if (only) process.exit(0);
fs.writeFileSync(`${dir}/list.txt`, files.map((f) => `file '${process.cwd()}/${f}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${dir}/list.txt`, '-c', 'copy', out]);
fs.rmSync(dir, {recursive: true, force: true});
console.log(`${total} frames in ${parts.length} parts`);
process.exit(0);
