import React from 'react';
import {clamp, ease} from '../lib/motion.ts';
import {Lift, oval, Paper, rect, round} from '../lib/Paper.tsx';
import {star} from '../puppet/designs.tsx';
import {RED} from '../puppet/Person.tsx';

/** Bottom centre is 0,0. About 240 tall. */
export const Boot: React.FC<{t: number; drip?: boolean}> = ({t, drip}) => (
  <g>
    <path d={oval(24, 2, 150, 20)} fill="#7fb4d8" opacity={0.75} />
    <path d={oval(120, 12, 60, 9)} fill="#a8d0ea" opacity={0.7} />
    <Lift h={8}>
      <Paper d="M-62 -226 L48 -226 L50 -118 Q58 -88 100 -80 Q142 -70 140 -20 L-64 -20Z" fill={RED} />
      <Paper d="M-60 -52 L138 -52 Q142 -36 140 -20 L-64 -20Z" fill="#b02427" edge={0.08} />
      <Paper d="M-70 -26 L146 -26 L142 0 L-68 0Z" fill="#33293a" />
      <Paper d="M-72 -262 L58 -262 L60 -214 L-74 -214Z" fill="#dfe6ee" />
      <path d={star(-6, -148, 27)} fill="#f8ecd2" />
      <path d="M-44 -200 Q-50 -130 -46 -70 M78 -70 Q112 -64 120 -48" stroke="#ff8f80" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8} />
    </Lift>
    {drip && [[-40, 0], [20, 0.55], [48, 1.1]].map(([x, o]) => {
      const p = ((t + o) % 1.6) / 1.6;
      const y = -212 + ease(p * 1.4) * 14 + Math.max(0, p - 0.45) ** 2 * 700;
      return y < -4 ? <path key={x} d={`M${x} ${y - 13} Q${x + 9} ${y + 3} ${x} ${y + 7} Q${x - 9} ${y + 3} ${x} ${y - 13}Z`} fill="#a8d0ea" /> : null;
    })}
  </g>
);

/** A found-item tag in Walt's handwriting. Eyelet near 0,0; string runs to the item. */
/** write: 0 to 1 while the words are being written. hand: whose handwriting. */
export const Note: React.FC<{lines: string[]; string?: [number, number]; angle: number; write?: number; hand?: 'walt' | 'dell'; plain?: boolean}> = ({lines, string, angle, write = 1, hand = 'walt', plain}) => {
  const total = lines.join('').length;
  const shown = (i: number) => Math.max(0, Math.round(write * total) - lines.slice(0, i).join('').length);
  return (
  <g>
    {string && (
      <path d={`M0 26 Q${string[0] * 0.55} ${Math.min(0, string[1]) - 40} ${string[0]} ${string[1]}`} fill="none" stroke="#d9b77c" strokeWidth={7} strokeLinecap="round" style={{filter: 'drop-shadow(-3px 6px 3px rgba(12,14,38,.4))'}} />
    )}
    <Lift h={16} transform={`rotate(${angle} 0 26)`}>
      <Paper d="M-130 0 L130 -3 L205 74 L202 442 L-203 438 L-205 76Z" fill="#eac588" edge={0.4} />
      <Paper d={oval(0, 40, 26, 26)} fill="#c5803e" /><circle cy={40} r={11} fill="#3a2a2c" />
      {lines.map((l, i) => {
        const size = Math.min((plain ? [88, 100, 88] : [66, 122, 74])[i], 372 / (l.length * 0.63));
        return (
          <text key={i} y={[148, 268, 372][i]} textAnchor="middle" fontFamily={hand === 'dell' ? 'Patrick Hand' : 'Kalam'} fontWeight={hand === 'dell' ? 400 : 700} fontSize={size} fill={i === 1 && !plain ? '#9c2b2b' : '#2d3560'} transform={`rotate(${[-1.5, 0.8, -1][i]})`}>{write >= 1 ? l : <>{l.slice(0, shown(i))}<tspan fill="none">{l.slice(shown(i))}</tspan></>}</text>
        );
      })}
      {!plain && write >= 1 && <path d="M-150 292 Q-20 284 152 294" stroke="#9c2b2b" strokeWidth={5} fill="none" strokeLinecap="round" />}
    </Lift>
  </g>
);};

/** Drops, rings, and wobbles to rest. u is seconds since it hit the counter. */
export const Ring: React.FC<{u: number}> = ({u}) => {
  const settle = ease((u - 1.7) / 0.9);
  const turn = Math.cos(u * 9 * (1 - settle * 0.6));
  const rx = Math.max(7, Math.abs(turn) * 62) * (1 - settle) + 66 * settle;
  const ry = 62 * (1 - settle) + 25 * settle;
  const y = -ry - 9 + (u < 0 ? u * 2600 : -Math.abs(Math.sin(u * 8)) * 60 * Math.exp(-u * 5));
  const tilt = (1 - settle) * Math.sin(u * 7) * 10;
  return (
    <g>
      <ellipse cx={-6} cy={4} rx={rx * 1.05 + 8} ry={12} fill="#241a30" opacity={u < 0 ? 0.12 : 0.38} />
      <g transform={`translate(0 ${y}) rotate(${tilt})`} fill="none">
        <ellipse rx={rx} ry={ry} stroke="#b97f1f" strokeWidth={21} />
        <ellipse rx={rx} ry={ry - 2} stroke="#ffcf4d" strokeWidth={13} />
        <ellipse rx={rx} ry={ry - 3} stroke="#fff3c4" strokeWidth={5} strokeDasharray="46 400" strokeDashoffset={-u * 160 * (1 - settle)} />
      </g>
    </g>
  );
};

/** Held up in a fist: the cord runs down out of frame. */
export const Plug: React.FC = () => (
  <g>
    <path d="M-8 20 C-20 160 40 260 -10 420 S30 700 0 820" stroke="#20253f" strokeWidth={15} fill="none" transform="rotate(-74)" />
    <g transform="rotate(-74)">
      <Lift h={6}>
        <Paper d={round(-34, -92, 68, 74, 14)} fill="#343b5e" />
        <Paper d={`${rect(-21, -134, 12, 44)} ${rect(9, -134, 12, 44)}`} fill="#d5dcea" />
      </Lift>
    </g>
  </g>
);

const Bag: React.FC<{fill: string; dark: string; w: number; y: number; h: number}> = ({fill, dark, w, y, h}) => (
  <Lift h={11}>
    <path d={`M-90 ${y + 10} Q-86 ${y - 92} 0 ${y - 92} Q86 ${y - 92} 90 ${y + 10}`} fill="none" stroke={dark} strokeWidth={20} />
    <Paper d={round(-w / 2, y, w, h, 34)} fill={fill} />
    <Paper d={round(-w / 2, y, w, 62, 26)} fill={dark} />
    <Paper d={rect(-26, y + 42, 52, 34)} fill="#e2ad45" />
  </Lift>
);

export const carries: Record<string, React.ReactNode> = {
  handbag: <Bag fill="#c9668a" dark="#a34a6d" w={364} y={236} h={236} />,
  duffel: <Bag fill="#5470a8" dark="#3f578a" w={430} y={232} h={226} />,
  newspaper: (
    <Lift h={11}>
      <Paper d="M-206 196 L0 220 L206 196 L212 470 L0 496 L-212 470Z" fill="#e9e4d6" />
      <Paper d="M0 220 L206 196 L212 470 L0 496Z" fill="#d6d0c0" />
      <path d="M-184 232 L-24 250 M24 250 L184 232" stroke="#4a4f66" strokeWidth={16} />
      <path d="M-184 268 L-24 286 M-184 292 L-24 310 M24 286 L184 268 M24 310 L184 292 M24 334 L184 316 M24 358 L184 340" stroke="#a5a294" strokeWidth={8} />
    </Lift>
  ),
};

/** Gold star-glint for a ring. */
export const Glint: React.FC<{u: number}> = ({u}) => {
  const p = clamp(u / 0.7);
  if (u < 0 || p >= 1) return null;
  const s = Math.sin(p * Math.PI) * 64;
  return <path d={`M0 ${-s} Q${s * 0.1} ${-s * 0.1} ${s} 0 Q${s * 0.1} ${s * 0.1} 0 ${s} Q${-s * 0.1} ${s * 0.1} ${-s} 0 Q${-s * 0.1} ${-s * 0.1} 0 ${-s}Z`} fill="#fff8dc" transform={`rotate(${p * 40})`} />;
};
