import React from 'react';
import {clamp} from '../lib/motion.ts';
import {Lift, oval, Paper} from '../lib/Paper.tsx';
import {Expression, Pose} from './types.ts';

/** Pieces every puppet shares: arms, eyes, mouth, blinking. */

const limb = (len: number, a: number, b: number) =>
  `M${-a} -6 Q0 ${-a} ${a} -4 L${b} ${len} Q0 ${len + b} ${-b} ${len}Z`;

/** Two-bone arm: returns shoulder and elbow angles in degrees. */
const solve = (dx: number, dy: number, l1: number, l2: number, bend: number) => {
  const d = clamp(Math.hypot(dx, dy), 20, l1 + l2 - 1);
  const base = Math.atan2(dy, dx) - Math.PI / 2;
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const B = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  const deg = 180 / Math.PI;
  return {a: (base + bend * A) * deg, b: bend * -(Math.PI - B) * deg};
};

export type ArmColors = {skin: string; skinDark: string; sleeve: string; cuff: string; mitten?: string; /** Coat sleeves reach the wrist. */ long?: boolean};
/** hold: something in the hand, drawn behind the fingers. ring: a wedding band. */
export const Arm: React.FC<{pose: Pose; side: -1 | 1; c: ArmColors; hold?: React.ReactNode; /** Like hold, but stays level however the hand turns. */ upright?: React.ReactNode; ring?: boolean}> = ({pose, side, c, hold, upright, ring}) => {
  const hand = side < 0 ? pose.handL : pose.handR;
  const sx = side * 172 + pose.body.x;
  const sy = 78 + pose.body.y;
  const {a, b} = solve(hand.x - sx, hand.y - sy, 196, 176, (side < 0 ? 1 : -1) * (hand.y < 120 ? -1 : 1));
  return (
    <Lift h={9} transform={`translate(${sx} ${sy}) rotate(${a})`}>
      <g transform={`translate(0 196) rotate(${b})`}>
        <Paper d={limb(150, c.long ? 38 : 31, c.long ? 31 : 23)} fill={c.skinDark} />
        {c.long && <Lift h={4}><Paper d="M-37 118 L37 118 L35 152 L-35 152Z" fill={c.cuff} /></Lift>}
        <g transform={`translate(0 168) rotate(${-a - b + hand.rot}) scale(${side} 1)`}>
          {upright ? <g transform={`scale(${side} 1) rotate(${-hand.rot})`}>{upright}</g> : hold}
          <Lift h={4}>
            {/* resting mitten, thumb inward */}
            <Paper d="M-58 -9 Q-50 -31 -18 -34 L24 -28 Q46 -20 45 6 Q44 27 20 29 L-42 28 Q-62 22 -58 -9Z" fill={c.mitten ?? c.skin} />
            <path d="M-54 3 L-28 1 M-51 15 L-24 14" stroke="#2a1830" strokeOpacity={0.28} strokeWidth={4} strokeLinecap="round" />
            <Paper d="M-26 -30 Q-52 -54 -60 -40 Q-62 -26 -34 -13Z" fill={c.mitten ?? c.skin} />
            {side > 0 && pose.point > 0.01 && <Paper d={`M-46 -14 L${-52 - 62 * pose.point} -12 Q${-64 - 62 * pose.point} 0 ${-52 - 62 * pose.point} 11 L-44 12Z`} fill={c.mitten ?? c.skin} />}
            {ring && (
              <Lift h={3}>
                <Paper d="M-14 -20 L-78 -17 Q-94 -4 -78 9 L-14 12Z" fill={c.mitten ?? c.skin} edge={0.3} />
                <path d="M-52 -21 Q-46 -4 -52 13" stroke="#b97f1f" strokeWidth={17} fill="none" />
                <path d="M-52 -21 Q-46 -4 -52 13" stroke="#ffcf4d" strokeWidth={11} fill="none" />
                <path d="M-53 -13 L-51 -4" stroke="#fff6cf" strokeWidth={5} strokeLinecap="round" />
              </Lift>
            )}
          </Lift>
        </g>
      </g>
      <Paper d={limb(196, 50, 39)} fill={c.sleeve} />
      <g transform={`translate(0 196) rotate(${b * 0.6})`}>
        {!c.long && <Lift h={4}><Paper d="M-44 -24 L44 -20 L41 20 L-41 17Z" fill={c.cuff} /></Lift>}
      </g>
    </Lift>
  );
};

export type EyeSpec = {x: number; y: number; rx: number; ry: number; iris: number; white: string; dark: string; lid: string; bag?: string; lash?: string};
export const Eye: React.FC<{id: string; side: -1 | 1; s: EyeSpec; lid: number; e: Expression}> = ({id, side, s, lid, e}) => {
  const {rx, ry} = s;
  const top = -ry - 4 + lid * (ry * 2 + 6);
  const low = ry - e.lidLow * 34 + 4;
  return (
    <g transform={`translate(${side * s.x} ${s.y})`}>
      {s.bag && <path d={`M${-rx + 2} 26 Q0 58 ${rx - 2} 24 Q0 38 ${-rx + 2} 26Z`} fill={s.bag} />}
      <clipPath id={id}><path d={oval(0, 0, rx, ry)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-rx} y={-ry} width={rx * 2} height={ry * 2} fill={s.white} />
        <g transform={`translate(${e.look.x * rx * 0.45} ${e.look.y * ry * 0.43}) scale(${e.pupil})`}>
          <circle r={s.iris} fill={s.dark} />
          <circle cx={s.iris * 0.35} cy={-s.iris * 0.35} r={s.iris * 0.28} fill="#fff" />
        </g>
        <rect x={-rx} y={top - 80} width={rx * 2} height={86} fill="#1a1530" opacity={0.25} />
        <path d={`M${-rx - 2} ${top - 90} H${rx + 2} V${top - 3} Q0 ${top + 7 - lid * 5} ${-rx - 2} ${top - 3}Z`} fill={s.lid} />
        <path d={`M${-rx} 60 V${low} Q0 ${low - 8} ${rx} ${low} V60Z`} fill={s.lid} />
      </g>
      {s.lash && (
        <g transform={`translate(0 ${Math.max(top * 0.6, -ry * 0.62)}) scale(${side} 1)`}>
          <path d={`M${rx * 0.72} -3 Q${rx} -2 ${rx + 11} 2 Q${rx + 3} 8 ${rx * 0.86} 8Z`} fill={s.lash} />
        </g>
      )}
    </g>
  );
};

export const mouthPath = (m: Expression['mouth']) => {
  const w = 44 * m.width;
  const k = -m.curve * 17;
  const l = k - m.skew * 6;
  const r = k + m.skew * 6;
  const up = -k * 0.7 - m.open * 14 - 3;
  const lo = -k * 0.7 + m.open * 44 + 4;
  return `M${-w} ${l} Q0 ${up} ${w} ${r} Q${w * 0.7} ${lo} 0 ${lo} Q${-w * 0.7} ${lo} ${-w} ${l}Z`;
};

export const Mouth: React.FC<{id: string; m: Expression['mouth']; y: number; scale?: number; lip?: string}> = ({id, m, y, scale = 1, lip = '#4a2533'}) => (
  <g transform={`translate(2 ${y}) scale(${scale})`}>
    <clipPath id={`${id}-m`}><path d={mouthPath(m)} /></clipPath>
    <path d={mouthPath(m)} fill={lip} />
    <g clipPath={`url(#${id}-m)`} opacity={clamp(m.open * 6)}>
      <rect x={-34} y={-24} width={68} height={21} fill="#efe3cd" />
      <ellipse cy={36} rx={26} ry={17} fill="#b5616a" />
    </g>
  </g>
);

/** Volume-driven lips: opens the current expression's mouth without losing its mood. */
export const talking = (e: Expression, level: number): Expression =>
  level < 0.06 ? e : {...e, mouth: {...e.mouth, open: Math.max(e.mouth.open, Math.min(0.85, level * 0.75)), curve: e.mouth.curve * 0.5, width: e.mouth.width * (1 - level * 0.18)}};

export const blinkAt = (t: number, blinks: number[]) =>
  blinks.reduce((m, b) => Math.max(m, clamp(1 - Math.abs(t - b) / 0.09)), 0);

