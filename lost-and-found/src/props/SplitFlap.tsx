import React from 'react';
import {cellState, FlapCell, FlapState} from '../lib/flap.ts';
import {ease} from '../lib/motion.ts';

const FACE = '#23263a';
const INK = '#fbeecb';

const Half: React.FC<{id: string; char: string; w: number; h: number; top: boolean; squash?: number; shade?: number}> = ({
  id, char, w, h, top, squash = 1, shade = 0,
}) => (
  <g transform={`scale(1 ${squash})`}>
    <g clipPath={`url(#${id}-${top ? 't' : 'b'})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill={top ? '#2c3048' : FACE} />
      <text y={h * 0.325} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={h * 0.93} fill={INK}>
        {char}
      </text>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#05060f" opacity={shade} />
    </g>
  </g>
);

const Cell: React.FC<{id: string; w: number; h: number; s: FlapState}> = ({id, w, h, s}) => {
  const a = Math.cos(s.p * Math.PI);
  return (
    <g>
      <clipPath id={`${id}-t`}><rect x={-w / 2} y={-h / 2} width={w} height={h / 2 - 0.8} /></clipPath>
      <clipPath id={`${id}-b`}><rect x={-w / 2} y={0.8} width={w} height={h / 2} /></clipPath>
      <Half id={id} char={s.to} w={w} h={h} top />
      <Half id={id} char={s.from} w={w} h={h} top={false} shade={s.p < 1 ? s.p * 0.35 : 0} />
      {s.p < 0.5 && <Half id={id} char={s.from} w={w} h={h} top squash={a} shade={s.p * 0.7} />}
      {s.p >= 0.5 && s.p < 1 && <Half id={id} char={s.to} w={w} h={h} top={false} squash={-a} shade={(1 - s.p) * 0.6} />}
      <rect x={-w / 2} y={-0.8} width={w} height={1.6} fill="#0b0d1a" />
    </g>
  );
};

/** Centred on 0,0. */
export const SplitFlap: React.FC<{id: string; cells: FlapCell[]; frame: number; width: number; height: number}> = ({
  id, cells, frame, width, height: base,
}) => {
  const gap = 4;
  // A cell that only ever shows a comma is narrow.
  // Leading cells that start blank stay folded away until the number needs them.
  const firstDigit = cells.findIndex((c) => c.char0 !== ' ');
  const change = Math.min(...cells.flatMap((c) => c.steps.map((s) => s.start)));
  const unfold = Number.isFinite(change) ? ease((frame - change + 5) / 8) : 0;
  // One or two digits get bigger cards, and shrink as the board widens.
  const few = cells.length - Math.max(0, firstDigit) <= 2;
  const height = few ? base * (1.24 - 0.24 * unfold) : base;
  const units = cells.map((c, i) => {
    const comma = c.char0 === ',' || c.steps.some((s) => s.to === ',');
    return (comma ? 0.36 : 1) * (i < firstDigit ? unfold : 1);
  });
  const u = Math.min((width - gap * (units.filter((v) => v > 0).length - 1)) / units.reduce((a, b) => a + b, 0), height * (few ? 0.86 - 0.16 * unfold : 0.7));
  const shown = units.filter((v) => v > 0).length;
  const total = units.reduce((a, b) => a + b, 0) * u + gap * (shown - 1);
  let x = -total / 2;
  return (
    <g>
      <rect x={-total / 2 - 9} y={-height / 2 - 9} width={total + 18} height={height + 18} rx={10} fill="#10121f" />
      {cells.map((c, i) => {
        const w = units[i] * u;
        const cx = x + w / 2;
        if (units[i] > 0) x += w + gap;
        if (w < 2) return null;
        return (
          <g key={i} transform={`translate(${cx} 0)`}>
            <Cell id={`${id}-${i}`} w={w} h={height} s={cellState(c, frame)} />
          </g>
        );
      })}
    </g>
  );
};
