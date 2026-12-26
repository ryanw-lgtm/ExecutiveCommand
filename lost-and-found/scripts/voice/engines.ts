/**
 * The voice interface. To add a paid voice, write one more engine here and name it in episodes/cast.json.
 * Nothing else in the studio knows where a voice came from.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import type {Word} from '../../src/lib/timeline.ts';

export type VoiceJob = {id: string; text: string; /** How to pronounce it, when that differs from the caption. */ say?: string; out: string; voice: string; speed: number};
/** Writes each job's WAV to job.out and returns word times. */
export type VoiceEngine = (jobs: VoiceJob[]) => Record<string, Word[]>;

const local = (venv: string, script: string, setup: string): VoiceEngine => (jobs) => {
  const python = `${venv}/bin/python`;
  if (!fs.existsSync(python)) throw new Error(`Run scripts/voice/${setup} first`);
  const out = execFileSync(python, [`scripts/voice/${script}`], {
    input: jobs.map((j) => JSON.stringify(j)).join('\n'),
    stdio: ['pipe', 'pipe', 'inherit'],
  }).toString();
  const rows = out.trim().split('\n').map((l) => JSON.parse(l));
  return Object.fromEntries(jobs.map((j, i) => [j.id, rows[i].words]));
};

/** Quick, clear, plain reading. */
const kokoro = local('.venv', 'kokoro_engine.py', 'setup.sh');
/** Slower, acted. Uses the voices saved in episodes/voices. */
const qwen = local('.venv-qwen', 'qwen_engine.py', 'setup-qwen.sh');

/** Your own recordings: put them in recordings/<line id>.wav. Word times are estimated from word length. */
const recording: VoiceEngine = (jobs) =>
  Object.fromEntries(
    jobs.map((j) => {
      const src = `recordings/${j.id}.wav`;
      if (!fs.existsSync(src)) throw new Error(`Missing ${src}: "${j.text}"`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', j.out]);
      const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', j.out]).toString());
      const words = j.text.split(/\s+/);
      const cost = words.map((w) => w.length + 2 + (/[,.?!]$/.test(w) ? 4 : 0));
      const unit = dur / cost.reduce((a, b) => a + b, 0);
      let t = 0;
      return [j.id, words.map((w, i) => ({w, start: t, end: (t += cost[i] * unit)}))];
    }),
  );

export const engines: Record<string, VoiceEngine> = {kokoro, qwen, recording};
