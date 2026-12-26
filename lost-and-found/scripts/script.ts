import fs from 'node:fs';
import type {Line} from '../src/lib/timeline.ts';

/** Reads the spoken lines out of scripts/<episode>.md, so the script stays the one place words are written. */
export const readScript = (ep: string): Record<string, Line & {say?: string}> => {
  const out: Record<string, any> = {};
  for (const row of fs.readFileSync(`scripts/${ep}.md`, 'utf8').split('\n')) {
    const m = row.match(/^- (\w+) ([A-Z]+)( \(VO\))?: (.*?)(?: \{say: (.*)\})?$/);
    if (!m) { if (row.startsWith('- ')) throw new Error(`Cannot read script line: ${row}`); continue; }
    if (out[m[1]]) throw new Error(`${ep}: line id ${m[1]} used twice`);
    out[m[1]] = {id: m[1], speaker: m[2], text: m[4], ...(m[3] && {vo: true}), ...(m[5] && {say: m[5]})};
  }
  return out;
};
