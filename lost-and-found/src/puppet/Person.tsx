import React from 'react';
import {Lift, oval, Paper} from '../lib/Paper.tsx';
import {designs, star} from './designs.tsx';
import {Arm, blinkAt, Eye, Mouth} from './parts.tsx';
import {Expression, Pose} from './types.ts';

export const RED = '#d8322f';

export const Leg: React.FC<{side: -1 | 1; pants: string; boots: string; top: number; foot: number; lift: number}> = ({side, pants, boots, top, foot, lift}) => {
  const red = boots === 'red';
  const h = red ? 150 : 96;
  return (
    <g transform={`translate(${side * 74} ${-lift})`}>
      <Paper d={`M-46 ${top} L46 ${top} L38 ${foot - h + 20} L-38 ${foot - h + 20}Z`} fill={pants} />
      <Lift h={5}>
        <Paper d={`M-47 ${foot - h} L47 ${foot - h} L49 ${foot - 46} Q${62 + side * 8} ${foot - 30} 58 ${foot - 10} L-58 ${foot - 10} Q${-62 + side * 8} ${foot - 30} -49 ${foot - 46}Z`} fill={red ? RED : boots} />
        <Paper d={`M-60 ${foot - 12} L60 ${foot - 12} L58 ${foot + 4} L-58 ${foot + 4}Z`} fill="#33293a" />
        {red && <Paper d={`M-56 ${foot - h - 18} L56 ${foot - h - 18} L54 ${foot - h + 20} L-54 ${foot - h + 20}Z`} fill="#f8ecd2" />}
        {red && <path d={star(0, foot - 84, 24)} fill="#f8ecd2" />}
      </Lift>
    </g>
  );
};

/** Anyone who is not Dell. Origin is the base of the neck, like Dell's rig. */
export const Person: React.FC<{
  id: string; who: string; pose: Pose; expression: Expression; t: number; blinks: number[];
  stance?: 'none' | 'standing' | 'seated'; stride?: number; ringL?: boolean; inL?: React.ReactNode; inR?: React.ReactNode; carry?: React.ReactNode; children?: React.ReactNode;
}> = ({id, who, pose, expression: e, t, blinks, stance = 'none', stride = 0, ringL, inL, inR, carry, children}) => {
  const d = designs[who];
  if (!d) throw new Error(`No character design "${who}"`);
  const breath = Math.sin(t * 2.1 + who.length) * 2.2;
  const blink = blinkAt(t, blinks);
  const brow = (s: -1 | 1, b: {y: number; rot: number}) => {
    const {w, h} = d.brow;
    return (
      <g transform={`translate(${s * d.eye.x} ${d.brow.y + b.y * 0.8}) rotate(${-s * b.rot}) scale(${s} 1)`}>
        <Lift h={2}><Paper d={`M${w} ${h * 0.8} Q${w * 0.7} ${-h * 1.4} ${-w * 0.85} ${-h} L${-w} ${h} Q${w * 0.2} ${h * 0.5} ${w} ${h * 0.8}Z`} fill={d.brow.fill} /></Lift>
      </g>
    );
  };
  return (
    <g>
      {stance === 'standing' && ([-1, 1] as const).map((s) => (
        <Leg key={s} side={s} pants={d.legs.pants} boots={d.legs.boots} top={440} foot={700} lift={Math.max(0, stride * s) * 34} />
      ))}
      {stance === 'seated' && ([-1, 1] as const).map((s) => (
        <g key={s}>
          <Leg side={s} pants={d.legs.pants} boots={d.legs.boots} top={520} foot={880} lift={0} />
          <Lift h={6}><Paper d={oval(s * 84, 520, 84, 66)} fill={d.legs.pants} /></Lift>
        </g>
      ))}
      <g transform={`translate(${pose.body.x} ${pose.body.y + breath}) rotate(${pose.body.rot} 0 400)`}>
        {/* neck */}
        <Paper d="M-40 -46 L40 -46 L46 20 L-46 20Z" fill={d.skinDark} edge={0} />
        {d.torso}
        {children}
        <g transform={`translate(${pose.head.x} ${pose.head.y + breath * 0.6}) rotate(${pose.head.rot} 0 -10)`}>
          <Lift h={11}>
            {d.back}
            <Paper d={d.face} fill={d.skin} />
            {d.under}
            <Eye id={`${id}-l`} side={-1} s={d.eye} lid={Math.max(e.lidL, blink)} e={e} />
            <Eye id={`${id}-r`} side={1} s={d.eye} lid={Math.max(e.lidR, blink)} e={e} />
            {d.nose}
            <Mouth id={id} m={e.mouth} y={d.mouth.y} scale={d.mouth.scale} lip={d.mouth.lip} />
            {d.front}
            {brow(-1, e.browL)}
            {brow(1, e.browR)}
          </Lift>
        </g>
      </g>
      {carry}
      <Arm pose={pose} side={-1} c={d.arm} ring={ringL} upright={inL} />
      <Arm pose={pose} side={1} c={d.arm} upright={inR} />
    </g>
  );
};
