import React from 'react';
import {TimedLine, Word} from './timeline.ts';

export type Chunk = {start: number; end: number; words: Word[]};
const MAX_CHARS = 19;

/** Two to four words at a time, never running across a sentence. */
export const chunkWords = (words: Word[]): Word[][] => {
  const phrases: Word[][] = [[]];
  for (const w of words) {
    phrases[phrases.length - 1].push(w);
    if (/[.?!,:]$/.test(w.w)) phrases.push([]);
  }
  const out: Word[][] = [];
  const len = (c: Word[]) => c.map((w) => w.w).join(' ').length;
  // Cheapest way to cut a phrase: even lengths, no lone words, nothing too long to read at a glance.
  const cost = (c: Word[]) => (c.length > 4 ? 1000 : 0) + Math.max(0, len(c) - MAX_CHARS) * 3 + (c.length === 1 ? 40 : 0) + (len(c) - 13) ** 2 * 0.12 + 5;
  for (const p of phrases.filter((q) => q.length)) {
    const best: {c: number; cuts: Word[][]}[] = [{c: 0, cuts: []}];
    for (let e = 1; e <= p.length; e++)
      best[e] = Array.from({length: e}, (_, b) => ({c: best[b].c + cost(p.slice(b, e)), cuts: [...best[b].cuts, p.slice(b, e)]})).reduce((a, b) => (b.c < a.c ? b : a));
    out.push(...best[p.length].cuts);
  }
  return out;
};

const TORN = 'polygon(0.6% 6%, 22% 0, 51% 4%, 78% 1%, 99.4% 5%, 100% 93%, 76% 100%, 48% 96%, 21% 99%, 0 95%)';
const COLOURS: Record<string, string> = {DELL: '#18213f', MOM: '#1d5a60', JUNE: '#7a4a12', GRAYCOAT: '#4d5265', WALT: '#5b3f24', VERA: '#5f3468', HANK: '#8a4a1a', THEO: '#2f3f78', OTIS: '#2f5c46', CAL: '#a13f1f', NORA: '#8f2c48'};

export const Captions: React.FC<{lines: TimedLine[]; t: number; y: number}> = ({lines, t, y}) => {
  const line = [...lines].reverse().find((l) => t >= l.start - 0.02);
  if (!line) return null;
  const chunks = chunkWords(line.clip.words);
  const u = t - line.start;
  let i = 0;
  while (i < chunks.length - 1 && u >= chunks[i + 1][0].start - 0.04) i++;
  const chunk = chunks[i];
  const next = lines[lines.indexOf(line) + 1];
  if (u > chunk[chunk.length - 1].end + 0.45 && (i === chunks.length - 1) && !(next && next.start - t < 0.35)) return null; // no blink between two close lines
  const chars = chunk.map((w) => w.w).join(' ').length;
  const size = Math.min(98, 760 / (chars * 0.47 + 0.4));
  const pop = Math.min(1, 0.86 + (u - chunk[0].start + 0.04) * 1.6);
  return (
    <div style={{position: 'absolute', left: 40, width: 838, top: y - 80, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `scale(${pop}) rotate(-0.6deg)`, filter: 'drop-shadow(-4px 9px 7px rgba(8,10,30,.5))'}}>
        <div style={{background: COLOURS[line.speaker] ?? '#3d2f4d', clipPath: TORN, padding: '10px 26px 14px', whiteSpace: 'nowrap', fontFamily: 'Barlow Condensed', fontWeight: 700, fontSize: size, lineHeight: 1.08, color: '#fbf3dd'}}>
          {chunk.map((w, k) => {
            const on = u >= w.start - 0.03 && (k === chunk.length - 1 || u < chunk[k + 1].start - 0.03);
            return (
              <span key={k} style={{display: 'inline-block', padding: '0 0.12em', borderRadius: 7, background: on ? '#ffcb45' : 'transparent', color: on ? '#1b1f38' : undefined}}>{w.w}</span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
