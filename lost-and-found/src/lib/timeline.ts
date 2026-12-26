/**
 * Turns an episode file plus its measured voices into exact timings.
 * Times in an episode are seconds from the start of their shot, or are pinned to the dialogue:
 *   "s11a:jumped"      when that word starts
 *   "s11a:jumped+0.2"  0.2 s later
 *   "s11a.end"         when the line finishes
 *   "end-0.5"          before the shot ends
 * Pinned times survive a change of voice.
 */
export type Word = {w: string; start: number; end: number};
export type VoiceClip = {file: string; dur: number; words: Word[]; levels: number[]};
export type VoiceBook = Record<string, VoiceClip>;
export type Line = {id: string; speaker: string; text: string; vo?: boolean; gap?: number};
export type Sound = {t: number; use: string; gain?: number; dur?: number};

export type TimedLine = Line & {start: number; end: number; clip: VoiceClip};
export type TimedShot<S = any> = S & {from: number; dur: number; lines: TimedLine[]; sounds: Sound[]};

/** Volume envelope rate, for mouths. */
export const LEVEL_RATE = 30;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9':-]/g, '');

const resolveTime = (v: string, lines: TimedLine[], dur: number): number => {
  const m = v.match(/^(?:(end)|([\w-]+)(?:\.(end)|:([^+]+?)))([+-]\d*\.?\d+)?$/);
  if (!m) throw new Error(`Cannot read time "${v}"`);
  const plus = Number(m[5] ?? 0);
  if (m[1]) return dur + plus;
  const line = lines.find((l) => l.id === m[2]);
  if (!line) throw new Error(`Time "${v}" names a line that is not in this shot`);
  if (m[3]) return line.end + plus;
  const word = line.clip.words.find((w) => norm(w.w) === norm(m[4]));
  if (!word) throw new Error(`Time "${v}": no such word in "${line.text}"`);
  return line.start + word.start + plus;
};

const TIME_KEYS = new Set(['t', 'at', 'freezeAt', 'appearAt', 'until', 'cover', 'carryDrop', 'glint', 'vanish', 'showAt']);
const resolveAll = (node: any, lines: TimedLine[], dur: number): any => {
  if (Array.isArray(node)) return node.map((n) => resolveAll(n, lines, dur));
  if (node === null || typeof node !== 'object') return node;
  return Object.fromEntries(
    Object.entries(node).map(([k, v]) =>
      TIME_KEYS.has(k) && typeof v === 'string' ? [k, resolveTime(v, lines, dur)] : [k, resolveAll(v, lines, dur)],
    ),
  );
};

export const buildTimeline = <S = any,>(episode: {shots: any[]}, voice: VoiceBook, fps: number): {shots: TimedShot<S>[]; duration: number} => {
  let from = 0;
  const shots = episode.shots.map((shot) => {
    let t = shot.lead ?? 0.15;
    const lines: TimedLine[] = (shot.lines ?? []).map((l: Line) => {
      const clip = voice[l.id];
      if (!clip) throw new Error(`No voice for line ${l.id}. Run: npm run voices`);
      const start = t + (l.gap ?? 0);
      t = start + clip.dur;
      return {...l, start, end: t, clip};
    });
    const raw = shot.dur ?? Math.max(shot.min ?? 0, t + (shot.tail ?? 0.25));
    const dur = Math.round(raw * fps) / fps;
    const out = {...resolveAll({...shot, lines: undefined}, lines, dur), lines, from, dur, sounds: resolveAll(shot.sounds ?? [], lines, dur)};
    from += dur;
    return out;
  });
  return {shots, duration: from};
};
