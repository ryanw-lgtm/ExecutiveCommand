import React from 'react';
import {cellState, FlapCell, FlapState} from '../lib/flap.ts';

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
  id, cells, frame, width, height,
}) => {
  const gap = 4;
  // A cell that only ever shows a comma is narrow.
  const units = cells.map((c) => (c.char0 === ',' && c.steps.length === 0 ? 0.36 : 1));
  const u = Math.min((width - gap * (cells.length - 1)) / units.reduce((a, b) => a + b, 0), height * 0.7);
  const total = units.reduce((a, b) => a + b, 0) * u + gap * (cells.length - 1);
  let x = -total / 2;
  return (
    <g>
      <rect x={-total / 2 - 9} y={-height / 2 - 9} width={total + 18} height={height + 18} rx={10} fill="#10121f" />
      {cells.map((c, i) => {
        const w = units[i] * u;
        const cx = x + w / 2;
        x += w + gap;
        return (
          <g key={i} transform={`translate(${cx} 0)`}>
            <Cell id={`${id}-${i}`} w={w} h={height} s={cellState(c, frame)} />
          </g>
        );
      })}
    </g>
  );
};
