/** Split-flap timing. Pure functions, shared by the picture (SplitFlap.tsx) and the sound generator. */

export type FlapStep = {start: number; dur: number; from: string; to: string};
export type FlapCell = {char0: string; steps: FlapStep[]};
export type FlapChange = {
  /** Seconds. */
  at: number;
  to: string;
  /** Seconds from the first flap to the last one landing. */
  spin: number;
};

const DRUM = '9876543210';

const pad = (s: string, n: number) => s.padStart(n, ' ');

/**
 * Every cell riffles down its drum and stops on its target. Cells settle right to left,
 * so the leading digit, the one that carries the news, lands last and slowest.
 */
export const flapCells = (initial: string, changes: FlapChange[], fps: number): FlapCell[] => {
  const width = Math.max(initial.length, ...changes.map((c) => c.to.length));
  const cells: FlapCell[] = [...pad(initial, width)].map((c) => ({char0: c, steps: []}));
  let current = pad(initial, width);

  for (const change of changes) {
    const target = pad(change.to, width);
    const start = Math.round(change.at * fps);
    const total = Math.round(change.spin * fps);
    // Leading cells that end up blank should not steal the finish from the first real digit.
    const lead = target.search(/[^ ]/);
    cells.forEach((cell, i) => {
      const from = current[i];
      const to = target[i];
      if ((from === ',' || to === ',') && from === to) return;
      const rank = i < lead ? 0.45 : 1 - (i - lead) / Math.max(1, width - lead) * 0.6;
      const end = start + Math.round(total * rank);
      const last = i === lead ? 9 : 5;
      const first = start + (width - i);
      if (from === ',' || to === ',') {
        cell.steps.push({start: first, dur: last, from, to});
        return;
      }
      // Riffle down through digits, landing on the target. A blank is only ever a first or last card:
      // blanks in the middle would make the number look broken.
      const quick = 3;
      const wanted = Math.max(1, Math.floor((end - last - first) / quick) + 1);
      const stop = to === ' ' ? '0' : to;
      const origin = from === ' ' ? '0' : from;
      const n = DRUM.length;
      let count = (DRUM.indexOf(stop) - DRUM.indexOf(origin) + n) % n || (to === ' ' ? 0 : n);
      while (count + n <= wanted) count += n;
      // Too far to walk, or so close it would sit still: join the drum part-way round instead.
      if (count > wanted || (to !== ' ' && count < wanted * 0.5)) count = wanted;
      const chars: string[] = [];
      for (let k = count - 1; k >= 0; k--) chars.push(DRUM[(DRUM.indexOf(stop) - k + n * 9) % n]);
      if (to === ' ') chars.push(' ');
      count = chars.length;
      let prev = from;
      const span = Math.max(count - 1, 1);
      chars.forEach((ch, k) => {
        const isLast = k === count - 1;
        const s = isLast ? end - last : Math.round(first + ((end - last - first) * k) / span);
        const e = isLast ? end : Math.round(first + ((end - last - first) * (k + 1)) / span);
        cell.steps.push({start: s, dur: Math.max(1, e - s), from: prev, to: ch});
        prev = ch;
      });
    });
    current = target;
  }
  return cells;
};

export type FlapState = {from: string; to: string; p: number};

export const cellState = (cell: FlapCell, frame: number): FlapState => {
  let shown = cell.char0;
  for (const s of cell.steps) {
    if (frame < s.start) break;
    if (frame < s.start + s.dur) return {from: s.from, to: s.to, p: (frame - s.start) / s.dur};
    shown = s.to;
  }
  return {from: shown, to: shown, p: 1};
};
