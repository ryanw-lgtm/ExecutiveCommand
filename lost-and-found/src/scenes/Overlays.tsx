import React from 'react';
import {clamp, easeBack} from '../lib/motion.ts';
import {Lift, oval, Paper} from '../lib/Paper.tsx';

const Card: React.FC<{x: number; y: number; text: string; fill: string; ink: string; u: number; rot: number}> = ({x, y, text, fill, ink, u, rot}) =>
  u < 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.max(0.01, easeBack(u / 0.25))})`}>
      <Lift h={14}>
        <Paper d="M-198 -86 L196 -90 L200 -26 Q176 0 200 26 L197 88 L-196 86 L-200 26 Q-176 0 -200 -26Z" fill={fill} edge={0.4} />
        <text textAnchor="middle" y={38} fontFamily="Alfa Slab One" fontSize={text.length > 5 ? 74 : 100} fill={ink}>{text}</text>
      </Lift>
    </g>
  );

/** The hard choice: two tickets, then a countdown while the viewer picks. */
export const Choice: React.FC<{c: {at: number; a: string; b: string; second: any; t: number; count: number}; second: number; t: number}> = ({c, second, t}) => {
  const left = c.t + c.count - t;
  const n = Math.ceil(left);
  const frac = clamp(n - left);
  return (
    <g>
      <Card x={238} y={215} text={c.a} fill="#7fb4d8" ink="#18213f" u={t - c.at} rot={-3} />
      <Card x={680} y={215} text={`${c.b}?`} fill="#ffcb45" ink="#18213f" u={t - second} rot={3} />
      {t >= second && (
        <Lift h={5}><Paper d={oval(459, 215, 42, 42)} fill="#fbf3dd" /><text x={459} y={231} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={46} fill="#18213f">or</text></Lift>
      )}
      {left <= c.count && left > 0 && (
        <g transform={`translate(800 470) scale(${1.18 - clamp(frac * 5) * 0.18})`}>
          <Lift h={8}><Paper d={oval(0, 0, 78, 78)} fill="#18213f" /></Lift>
          <circle r={67} fill="none" stroke="#ffcb45" strokeWidth={10} strokeDasharray={421} strokeDashoffset={421 * frac} transform="rotate(-90)" strokeLinecap="round" />
          <text textAnchor="middle" y={33} fontFamily="Barlow Condensed" fontWeight={700} fontSize={98} fill="#fbf3dd">{n}</text>
        </g>
      )}
    </g>
  );
};

export const Banner: React.FC<{text: string; u: number; y?: number}> = ({text, u, y = 1375}) =>
  u < 0 ? null : (
    <g transform={`translate(459 ${y}) rotate(-2) scale(${Math.max(0.01, easeBack(u / 0.28))})`}>
      <Lift h={16}>
        <Paper d="M-400 -88 L396 -96 L402 88 L-396 94Z" fill="#ffcb45" edge={0.4} />
        <text textAnchor="middle" y={Math.min(36, 265 / (text.length * 0.735))} fontFamily="Alfa Slab One" fontSize={Math.min(100, 730 / (text.length * 0.735))} fill="#18213f">{text}</text>
      </Lift>
    </g>
  );
