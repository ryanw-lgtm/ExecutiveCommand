import React from 'react';
import {Lift, oval, Paper, rect} from '../lib/Paper.tsx';
import {SnowField} from './Lobby.tsx';
import {pine, Shelves, Wall} from './Station.tsx';

/** The counter from close up, shelves out of focus behind. */
export const Tabletop: React.FC<{bare?: boolean; noMug?: boolean}> = ({bare, noMug}) => (
  <g>
    <g style={{filter: 'blur(9px)'}} transform="translate(-140 -130) scale(1.15)"><Wall /><Shelves bare={bare} noMug={noMug} /></g>
    <Lift h={-14}><Paper d={rect(-600, 1000, 2400, 480)} fill="#c68b56" /></Lift>
    {[1050, 1120, 1210, 1330].map((y, i) => <path key={y} d={`M-600 ${y} L1800 ${y - 8 + i * 4}`} stroke="#a66f42" strokeWidth={5} opacity={0.5} />)}
    <Lift h={14}><Paper d={rect(-600, 1470, 2400, 60)} fill="#dba56b" edge={0.35} /></Lift>
    <Paper d={rect(-600, 1526, 2400, 1000)} fill="#7a4a38" />
  </g>
);

/** Night glass. Whatever is in children is the reflection. */
export const Mirror: React.FC<{t: number; dawn?: number; children: React.ReactNode}> = ({t, dawn = 0, children}) => (
  <g>
    <Paper d={rect(-500, -500, 2100, 3000)} fill="#16224c" edge={0} />
    <rect x={-500} y={-500} width={2100} height={3000} fill="#f0a56e" opacity={dawn * 0.75} />
    <Paper d="M-500 900 Q100 700 500 830 T1600 780 V2500 H-500Z" fill="#2b4076" />
    {[[60, 1.9], [860, 2.3], [250, 1.3], [700, 1.4]].map(([x, s]) => <Paper key={x} d={pine(x, 1010, s)} fill="#223566" />)}
    <Paper d="M-500 1010 Q200 930 640 1000 T1600 970 V2500 H-500Z" fill="#5c79b4" />
    {/* the lamp, reflected */}
    <g style={{filter: 'blur(5px)'}} opacity={0.75}><path d="M720 230 L860 230 L890 285 L690 285Z" fill="#dfa53a" /><path d={oval(790, 292, 40, 26)} fill="#fff0bd" /></g>
    <g opacity={0.8}>{children}</g>
    <SnowField t={t} x={-100} y={-100} w={1300} h={1500} n={110} size={1.5} />
    <path d="M120 -100 L330 -100 L-60 900 L-270 900Z M420 -100 L470 -100 L80 900 L30 900Z" fill="#cfe0ff" opacity={0.07} />
  </g>
);

export const MirrorFrame: React.FC = () => (
  <g>
    <Lift h={14}>
      <Paper fill="#7a4c39" d={`${rect(-500, -500, 2100, 620)} ${rect(-500, 1320, 2100, 1400)} ${rect(-500, 100, 545, 1240)} ${rect(1010, 100, 600, 1240)}`} />
    </Lift>
    <Lift h={8}><Paper d={rect(-500, 1310, 2100, 50)} fill="#96614a" edge={0.3} /></Lift>
    <Paper d="M45 1312 Q180 1262 330 1300 Q520 1318 700 1296 Q880 1262 1010 1312Z" fill="#e4ecfb" />
  </g>
);
