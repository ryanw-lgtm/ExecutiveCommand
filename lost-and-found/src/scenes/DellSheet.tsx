import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Paper, PaperDefs, rect} from '../lib/Paper.tsx';
import {DellBody} from '../puppet/Dell.tsx';
import {expressions as dellExpressions, poses as dellPoses} from '../puppet/poses.ts';

const cells: [string, string][] = [
  ['tired', 'counterRest'], ['deadpan', 'counterRest'], ['suspicious', 'counterRest'],
  ['wry', 'counterRest'], ['alarm', 'recoil'], ['dread', 'slump'],
];

export const DellSheet: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 1500 1240" width="100%" height="100%">
      <PaperDefs />
      <Paper d={rect(0, 0, 1500, 1240)} fill="#3a5f86" edge={0} />
      {cells.map(([e, p], i) => {
        const x = (i % 3) * 500;
        const y = Math.floor(i / 3) * 620;
        return (
          <g key={e}>
            <clipPath id={`c${i}`}><rect x={x} y={y} width={500} height={540} /></clipPath>
            <g clipPath={`url(#c${i})`}>
              <g transform={`translate(${x + 250} ${y + 440})`}>
                <DellBody id={`d${i}`} pose={dellPoses[p]} expression={dellExpressions[e]} t={0} />
              </g>
            </g>
            <text x={x + 250} y={y + 594} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={46} letterSpacing={4} fill="#f6e3b8">{e.toUpperCase()}</text>
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);
