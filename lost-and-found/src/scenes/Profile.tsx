import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Lift, Paper, PaperDefs, rect} from '../lib/Paper.tsx';
import {DellBody} from '../puppet/Dell.tsx';
import {expressions, poses} from '../puppet/poses.ts';

/** Profile picture. Square, but everything that matters sits inside the circle an app crops to. */
export const Profile: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1080" width="100%" height="100%" style={{filter: "saturate(1.3) contrast(1.12)"}}>
      <PaperDefs />
      <Paper d={rect(-20, -20, 1120, 1120)} fill="#1d3a66" edge={0} />
      <Lift h={16}><Paper d="M540 95 a415 415 0 1 0 .1 0Z" fill="#f0b546" /></Lift>
      <g transform="translate(540 885) scale(1.72)">
        <DellBody id="profile" pose={poses.counterRest} expression={expressions.tired} t={0} />
      </g>
    </svg>
  </AbsoluteFill>
);
