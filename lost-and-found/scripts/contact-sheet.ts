/**
 * Review stills: node scripts/contact-sheet.ts [video] [seconds between stills]
 * Shades the areas covered by app buttons, so anything important under them is obvious.
 */
import {execFileSync} from 'node:child_process';

const video = process.argv[2] ?? 'out/style-test.mp4';
const every = Number(process.argv[3] ?? 3);
const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', video]).toString());
const n = Math.ceil(dur / every);
const cols = Math.min(5, n);
const zones = 'drawbox=x=0:y=1536:w=1080:h=384:color=0xff2d6f@0.3:t=fill,drawbox=x=918:y=0:w=162:h=1536:color=0xff2d6f@0.3:t=fill';
const out = video.replace(/\.\w+$/, '-stills.png');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf',
  `fps=1/${every}:start_time=0:round=up,${zones},scale=432:-1,tile=${cols}x${Math.ceil(n / cols)}:padding=6`, '-frames:v', '1', out]);
console.log(out);
