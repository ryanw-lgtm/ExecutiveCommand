import React from 'react';
import {clamp} from '../lib/motion.ts';
import {Lift, oval, Paper, rect} from '../lib/Paper.tsx';
import {Expression, Pose} from './types.ts';

const C = {
  skin: '#d19a74', skinDark: '#b77f5d', stubble: '#a8826f', nose: '#c4865f', bag: '#a97566',
  hair: '#3d3b49', grey: '#8f8f9d', eye: '#f6eddc', iris: '#2b2a3a',
  shirt: '#e9dcc0', shirtDark: '#cdbb99', vest: '#3f6b58', vestDark: '#305445', brass: '#dba53f',
};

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

const Arm: React.FC<{pose: Pose; side: -1 | 1}> = ({pose, side}) => {
  const hand = side < 0 ? pose.handL : pose.handR;
  const sx = side * 172 + pose.body.x;
  const sy = 78 + pose.body.y;
  const {a, b} = solve(hand.x - sx, hand.y - sy, 196, 176, side < 0 ? 1 : -1);
  return (
    <Lift h={9} transform={`translate(${sx} ${sy}) rotate(${a})`}>
      <g transform={`translate(0 196) rotate(${b})`}>
        <Paper d={limb(150, 31, 23)} fill={C.skinDark} />
        <g transform={`translate(0 168) rotate(${-a - b + hand.rot}) scale(${side} 1)`}>
          <Lift h={4}>
            {/* resting mitten, thumb inward */}
            <Paper d="M-58 -9 Q-50 -31 -18 -34 L24 -28 Q46 -20 45 6 Q44 27 20 29 L-42 28 Q-62 22 -58 -9Z" fill={C.skin} />
            <path d="M-54 3 L-28 1 M-51 15 L-24 14" stroke={C.skinDark} strokeWidth={4} strokeLinecap="round" />
            <Paper d="M-26 -30 Q-52 -54 -60 -40 Q-62 -26 -34 -13Z" fill={C.skin} />
          </Lift>
        </g>
      </g>
      <Paper d={limb(196, 50, 39)} fill={C.shirt} />
      <g transform={`translate(0 196) rotate(${b * 0.6})`}>
        <Lift h={4}><Paper d="M-44 -24 L44 -20 L41 20 L-41 17Z" fill={C.shirtDark} /></Lift>
      </g>
    </Lift>
  );
};

const Eye: React.FC<{id: string; x: number; lid: number; e: Expression}> = ({id, x, lid, e}) => {
  const rx = 36;
  const ry = 30;
  const top = -ry - 4 + lid * (ry * 2 + 6);
  return (
    <g transform={`translate(${x} -194)`}>
      <path d={`M${-rx + 2} 26 Q0 58 ${rx - 2} 24 Q0 38 ${-rx + 2} 26Z`} fill={C.bag} />
      <clipPath id={id}><path d={oval(0, 0, rx, ry)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-rx} y={-ry} width={rx * 2} height={ry * 2} fill={C.eye} />
        <g transform={`translate(${e.look.x * 16} ${e.look.y * 13}) scale(${e.pupil})`}>
          <circle r={14.5} fill={C.iris} />
          <circle cx={5} cy={-5} r={4} fill="#fff" />
        </g>
        <rect x={-rx} y={top - 80} width={rx * 2} height={86} fill="#1a1530" opacity={0.25} />
        <path d={`M${-rx - 2} ${top - 90} H${rx + 2} V${top - 3} Q0 ${top + 7 - lid * 5} ${-rx - 2} ${top - 3}Z`} fill={C.skinDark} />
        <path d={`M${-rx} 40 V${ry - e.lidLow * 34 + 4} Q0 ${ry - e.lidLow * 34 - 4} ${rx} ${ry - e.lidLow * 34 + 4} V40Z`} fill={C.skinDark} />
      </g>
    </g>
  );
};

const mouthPath = (m: Expression['mouth']) => {
  const w = 44 * m.width;
  const k = -m.curve * 17;
  const l = k - m.skew * 6;
  const r = k + m.skew * 6;
  const up = -k * 0.7 - m.open * 14 - 3;
  const lo = -k * 0.7 + m.open * 44 + 4;
  return `M${-w} ${l} Q0 ${up} ${w} ${r} Q${w * 0.7} ${lo} 0 ${lo} Q${-w * 0.7} ${lo} ${-w} ${l}Z`;
};

const Head: React.FC<{id: string; e: Expression; blink: number}> = ({id, e, blink}) => (
  <Lift h={12}>
    {/* back hair, ears */}
    <Paper d="M-124 -240 Q-132 -372 0 -374 Q134 -370 124 -236 L112 -160 L-114 -160Z" fill={C.hair} />
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 121} -176) scale(${s} 1)`}>
        <Paper d="M-14 -32 Q22 -44 23 -8 Q22 24 -4 36 L-16 28Z" fill={C.skinDark} />
      </g>
    ))}
    {/* pencil behind the ear */}
    <g transform="translate(130 -232) rotate(-64)">
      <Paper d={rect(-40, -7, 88, 14)} fill="#d7743e" />
      <path d="M-40 -7 L-62 0 L-40 7Z" fill="#ecd3a4" /><path d="M-55 -2.5 L-63 0 L-55 2.5Z" fill="#333" />
    </g>
    {/* long face */}
    <Paper d="M-113 -282 Q-108 -338 -4 -341 Q106 -338 113 -280 L112 -120 Q108 -52 58 -20 Q2 2 -54 -19 Q-108 -50 -112 -122Z" fill={C.skin} />
    <Paper d="M-112 -138 Q-94 -116 -76 -112 Q-38 -130 0 -126 Q40 -130 78 -111 Q98 -116 112 -136 L112 -118 Q107 -51 58 -20 Q2 2 -54 -19 Q-107 -49 -112 -120Z" fill={C.stubble} grain={1} edge={0.05} />
    {/* sideburns and swept fringe */}
    <Paper d="M-114 -290 L-92 -280 L-97 -178 L-113 -168Z" fill={C.grey} />
    <Paper d="M114 -290 L92 -280 L97 -178 L113 -168Z" fill={C.grey} />
    <Lift h={5}>
      <Paper d="M-120 -258 Q-140 -352 -62 -376 Q-6 -402 62 -380 Q136 -362 122 -258 Q104 -300 64 -309 L82 -322 Q24 -304 -28 -312 L-10 -324 Q-86 -314 -120 -258Z" fill={C.hair} />
      <path d="M-92 -324 Q-40 -366 34 -350 Q-34 -350 -78 -314Z" fill={C.grey} opacity={0.75} />
    </Lift>
    <Eye id={`${id}-l`} x={-51} lid={Math.max(e.lidL, blink)} e={e} />
    <Eye id={`${id}-r`} x={51} lid={Math.max(e.lidR, blink)} e={e} />
    {/* brows */}
    <Lift h={3} transform={`translate(-53 ${-243 + e.browL.y}) rotate(${e.browL.rot})`}>
      <Paper d="M-41 6 Q-30 -13 34 -9 L38 8 Q-8 5 -41 6Z" fill={C.hair} />
    </Lift>
    <Lift h={3} transform={`translate(53 ${-243 + e.browR.y}) rotate(${-e.browR.rot})`}>
      <Paper d="M41 6 Q30 -13 -34 -9 L-38 8 Q8 5 41 6Z" fill={C.hair} />
    </Lift>
    {/* nose with an old break in it */}
    <Lift h={6}>
      <Paper d="M-11 -204 Q-2 -212 10 -204 L20 -166 Q38 -136 27 -121 Q4 -106 -22 -120 Q-34 -134 -14 -164Z" fill={C.nose} />
    </Lift>
    <g transform="translate(2 -74)">
      <clipPath id={`${id}-m`}><path d={mouthPath(e.mouth)} /></clipPath>
      <path d={mouthPath(e.mouth)} fill="#4a2533" />
      <g clipPath={`url(#${id}-m)`} opacity={clamp(e.mouth.open * 6)}>
        <rect x={-34} y={-24} width={68} height={21} fill="#efe3cd" />
        <ellipse cy={36} rx={26} ry={17} fill="#b5616a" />
      </g>
    </g>
  </Lift>
);

const Torso: React.FC = () => (
  <Lift h={12}>
    <Paper d="M-62 -14 Q-150 4 -204 44 Q-226 70 -222 130 L-196 560 L196 560 L222 130 Q226 70 204 44 Q150 4 62 -14Z" fill={C.shirt} />
    <Paper d="M-54 -40 L54 -40 L58 14 Q0 48 -58 14Z" fill={C.skinDark} />
    <Lift h={7}>
      <Paper d="M-92 -8 L-170 26 Q-160 120 -190 170 L-184 560 L-3 560 L-3 212Z" fill={C.vest} />
      <Paper d="M92 -8 L170 26 Q160 120 190 170 L184 560 L-9 560 L-3 212Z" fill={C.vestDark} />
      <path d="M-92 -8 L-3 212 L-22 214 L-110 1Z M92 -8 L-3 212 L18 214 L110 1Z" fill={C.brass} opacity={0.85} />
    </Lift>
    {[262, 330, 398].map((y) => <Lift key={y} h={2}><Paper d={oval(14, y, 10, 10)} fill={C.brass} /></Lift>)}
    {/* collar */}
    <Lift h={5}>
      <Paper d="M-60 -24 L-94 2 L-60 60 L-6 22Z" fill="#f3e8d0" />
      <Paper d="M60 -24 L94 2 L60 60 L6 22Z" fill="#f3e8d0" />
    </Lift>
    {/* name badge */}
    <Lift h={4} transform="translate(129 37) rotate(12) scale(.62)">
      <Paper d={rect(-41, -19, 82, 38, 1)} fill={C.brass} />
      <text textAnchor="middle" y={11} fontFamily="Barlow Condensed" fontWeight={700} fontSize={31} letterSpacing={3} fill="#33291f">DELL</text>
    </Lift>
  </Lift>
);

const blinkAt = (t: number, blinks: number[]) =>
  blinks.reduce((m, b) => Math.max(m, clamp(1 - Math.abs(t - b) / 0.09)), 0);

type Props = {id: string; pose: Pose; expression: Expression; t: number; blinks?: number[]; children?: React.ReactNode};

/** Origin is the base of the neck. Children hang from the collar (the tag). */
export const DellBody: React.FC<Props> = ({id, pose, expression, t, blinks = [], children}) => {
  const breath = Math.sin(t * 1.9) * 2.4;
  return (
    <g transform={`translate(${pose.body.x} ${pose.body.y + breath}) rotate(${pose.body.rot} 0 400)`}>
      <Torso />
      {children}
      <g transform={`translate(${pose.head.x} ${pose.head.y + breath * 0.6}) rotate(${pose.head.rot} 0 -10)`}>
        <Head id={id} e={expression} blink={blinkAt(t, blinks)} />
      </g>
    </g>
  );
};

/** Separate so a counter can sit between the body and the arms. */
export const DellArms: React.FC<{pose: Pose}> = ({pose}) => (
  <g><Arm pose={pose} side={-1} /><Arm pose={pose} side={1} /></g>
);
