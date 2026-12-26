import React from 'react';
import {FlapCell} from '../lib/flap.ts';
import {Lift, oval, Paper} from '../lib/Paper.tsx';
import {SplitFlap} from './SplitFlap.tsx';

const W = 348;
const H = 252;
const DROP = 74;

/**
 * The show's signature. Origin is the middle of the wearer's collar; the string runs from either
 * side of the neck to the eyelet, and the tag swings a beat behind the string.
 */
export const LuggageTag: React.FC<{
  id: string; cells: FlapCell[]; frame: number; unit: string; unitFlip?: number;
  /** Degrees. */ angle: number; trail: number; spread?: number;
}> = ({id, cells, frame, unit, unitFlip = 1, angle, trail, spread = 62}) => {
  const r = (angle * Math.PI) / 180;
  const ex = -Math.sin(r) * DROP * 1.9;
  const ey = Math.cos(r) * DROP;
  const w = W / 2;
  const c = 54;
  const body = `M${-w + c} 0 L${w - c} -2 L${w} ${c - 8} L${w - 2} ${H} L${-w + 1} ${H - 3} L${-w} ${c - 6}Z`;
  const strand = (sx: number, off: number) => `M${sx} ${-4 + off} Q${sx * 0.55 + ex * 0.3} ${ey * 0.7} ${ex} ${ey + 24}`;
  return (
    <g>
      <g fill="none" strokeLinecap="round" style={{filter: 'drop-shadow(-3px 5px 3px rgba(12,14,38,.45))'}}>
        {[-spread, spread].map((s) => (
          <g key={s}>
            <path d={strand(s, 0)} stroke="#d9b77c" strokeWidth={6} />
            <path d={strand(s, 0)} stroke="#a57c45" strokeWidth={6} strokeDasharray="3 7" opacity={0.6} />
          </g>
        ))}
      </g>
      <Lift h={14} transform={`translate(${ex} ${ey}) rotate(${trail} 0 24)`}>
        <Paper d={body} fill="#eac588" edge={0.4} />
        <path d={`M${-w + 13} ${c + 2} V${H - 14} H${w - 14} V${c}`} fill="none" stroke="#a8773b" strokeWidth={2} opacity={0.5} />
        <Paper d={oval(0, 28, 21, 21)} fill="#c5803e" />
        <circle cy={28} r={9} fill="#3a2a2c" />
        <path d="M-7 21 Q0 12 6 22" stroke="#d9b77c" strokeWidth={6} fill="none" strokeLinecap="round" />
        <g transform={`translate(0 ${H * 0.475})`}>
          <SplitFlap id={id} cells={cells} frame={frame} width={W - 56} height={94} />
        </g>
        <text transform={`translate(0 ${H - 40}) scale(1 ${Math.max(0.05, unitFlip)})`} y={18} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={52} letterSpacing={10} fill="#3a2a2c" dx={5}>
          {unit}
        </text>
      </Lift>
    </g>
  );
};
