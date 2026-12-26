import React from 'react';
import {Lift, oval, Paper, rect} from '../lib/Paper.tsx';
import {clamp} from '../lib/motion.ts';

const F = '#b9784a', D = '#955b36', C = '#ecd3ae';
export type DogLook = {wag: number; head: number; ears: number; growl?: number; walk?: number; lookX?: number; lookY?: number; mouth?: number; blink?: number};

/** Gary. Feet at 0,0, about 430 tall. Three-quarter view facing left. */
export const Dog: React.FC<{t: number; l: DogLook; leash?: boolean}> = ({t, l, leash}) => {
  const walk = l.walk ?? 0;
  const leg = (x: number, ph: number, fill: string, top = -150) => (
    <g transform={`translate(${x} ${top}) rotate(${Math.sin(t * 13 + ph) * 26 * walk})`}><Paper d={`M-24 0 L24 0 L19 ${-top - 18} L-19 ${-top - 18}Z`} fill={fill} /><Paper d={oval(-6, -top - 12, 29, 14)} fill={C} /></g>
  );
  const wag = Math.sin(t * 15) * 24 * l.wag;
  const sit = 1 - walk;
  const g = l.growl ?? 0;
  const jit = g * Math.sin(t * 70) * 2;
  return (
    <g transform={`translate(${jit} ${-Math.abs(Math.sin(t * 13)) * 12 * walk})`}>
      <g transform={`translate(${128 - 10 * sit} ${-150 + 70 * sit}) rotate(${wag + 28})`}><Lift h={5}><Paper d="M-16 6 Q-10 -96 26 -148 Q44 -154 42 -132 Q26 -70 18 8Z" fill={D} /></Lift></g>
      {leg(92, 2, D)}{leg(-56, 0, D)}
      <Lift h={9}>
        <Paper fill={F} d={walk > 0.5 ? 'M-112 -250 Q0 -282 130 -238 Q164 -190 140 -132 Q20 -100 -100 -128 Q-134 -190 -112 -250Z' : 'M-96 -290 Q-10 -310 56 -230 Q150 -150 134 -20 L-86 -20 Q-122 -170 -96 -290Z'} />
        <Paper fill={C} d={walk > 0.5 ? 'M-112 -238 Q-70 -200 -76 -130 L-100 -128 Q-132 -190 -112 -238Z' : 'M-96 -276 Q-40 -200 -52 -60 L-88 -60 Q-118 -180 -96 -276Z'} />
        {walk <= 0.5 && <Paper d={oval(84, -56, 62, 56)} fill={D} />}
      </Lift>
      {leg(-78, 3.1, F)}{walk > 0.5 ? leg(112, 5, F) : <Paper d={oval(74, -12, 48, 15)} fill={C} />}
      {/* head */}
      <g transform={`translate(-84 -296) rotate(${l.head})`}>
        <Lift h={9}>
          <Paper d={rect(-46, 4, 104, 26, 3)} fill="#c33d3a" /><Paper d={oval(4, 40, 16, 16)} fill="#e2ad45" />
          <Paper d="M-92 -40 Q-96 -140 0 -146 Q96 -140 92 -40 Q88 20 0 26 Q-88 20 -92 -40Z" fill={F} />
          <Paper d="M-22 -144 Q0 -150 22 -144 L16 -60 L-16 -60Z" fill={C} edge={0} />
          <Paper d={oval(0, -24, 58, 44)} fill={C} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <g transform={`translate(${s * 40} -80)`}>
                <ellipse rx={20} ry={21 * (1 - (l.blink ?? 0))} fill="#fbf4e6" /><g transform={`translate(${(l.lookX ?? 0) * 7} ${(l.lookY ?? 0) * 7})`}><circle r={13 * (1 - (l.blink ?? 0))} fill="#2a1d1f" /><circle cx={4} cy={-5} r={4} fill="#fff" opacity={1 - (l.blink ?? 0)} /></g>
                <path d={`M-22 ${-26 + g * 8} L20 ${-28 - g * 0}`} transform={`rotate(${s * (g * 24 - 10 * l.ears)})`} stroke={D} strokeWidth={9} strokeLinecap="round" />
              </g>
              <g transform={`translate(${s * 82} -116) rotate(${s * (18 - 60 * l.ears)})`}><Lift h={5}><Paper d={`M${-24 * s} -14 Q${30 * s} -26 ${38 * s} 34 Q${34 * s} 92 ${10 * s} 98 Q${-22 * s} 60 ${-24 * s} -14Z`} fill={D} /></Lift></g>
            </g>
          ))}
          <Paper d="M-24 -50 Q0 -62 24 -50 Q18 -26 0 -24 Q-18 -26 -24 -50Z" fill="#33293a" />
          <path d={`M0 -24 V-10 M-28 ${-6 + g * 8} Q-12 ${6 - g * 12} 0 -8 Q12 ${6 - g * 12} 28 ${-6 + g * 8}`} stroke="#33293a" strokeWidth={5} fill="none" strokeLinecap="round" />
          {(l.mouth ?? 0) > 0.05 && <Paper d={`M-18 -2 Q0 6 18 -2 Q18 ${8 + 34 * clamp(l.mouth ?? 0)} 0 ${10 + 36 * clamp(l.mouth ?? 0)} Q-18 ${8 + 34 * clamp(l.mouth ?? 0)} -18 -2Z`} fill="#e0777c" />}
          {g > 0.1 && <path d="M-22 0 l5 12 l5 -11 M12 1 l5 11 l5 -12" fill="#fff" />}
        </Lift>
      </g>
      {leash && <path d="M-84 -262 Q-20 -120 60 -40 Q120 -4 250 0 Q300 4 320 -10" stroke="#2f7fa0" strokeWidth={11} fill="none" strokeLinecap="round" />}
    </g>
  );
};

export const dogLooks: Record<string, DogLook> = {
  happy: {wag: 1, head: -4, ears: 0.3, mouth: 1, lookY: -0.6}, tilt: {wag: 0.4, head: 16, ears: 0.6, mouth: 0, lookY: -0.7},
  trot: {wag: 0.8, head: 0, ears: 0.4, walk: 1, mouth: 0.7, lookX: -0.5}, plod: {wag: 0, head: 8, ears: -0.1, walk: 0.55, mouth: 0, lookY: 0.7, lookX: -0.3},
  sad: {wag: 0, head: 9, ears: -0.15, mouth: 0, lookY: 0.5}, wait: {wag: 0, head: 0, ears: 0.35, mouth: 0, lookX: -0.8}, growl: {wag: 0, head: -5, ears: -0.2, growl: 1, mouth: 0, lookX: 0.8, lookY: -0.4},
};
