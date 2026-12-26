import React from 'react';
import {clamp, ease, rand} from '../lib/motion.ts';
import {Lift, oval, Paper, rect, round} from '../lib/Paper.tsx';
import {pine} from './Station.tsx';

const L = -1500;
const W = 5000;
export const FLOOR = 1480;
const DOOR = {x: -720, y: 590, w: 440, h: FLOOR - 590};

/** Falling snow in any rectangle. */
export const SnowField: React.FC<{t: number; x: number; y: number; w: number; h: number; n: number; size?: number}> = ({t, x, y, w, h, n, size = 1}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const near = i % 2;
      const speed = (70 + near * 50 + rand(i) * 30) * size;
      const r = (3 + near * 2 + rand(i + 9) * 2) * size;
      const px = x + ((rand(i + 3) * w + t * 26 * size + Math.sin(t + i) * 12) % w);
      const py = y + ((rand(i + 7) * h + t * speed) % h);
      return <path key={i} d={rect(px, py, r * 2, r * 2, r * 0.5)} fill={near ? '#eef3ff' : '#a9bbe4'} />;
    })}
  </g>
);

export type LobbyLook = {clock?: {h: number; m: number; run?: number}; board?: string; boardTitle?: string; dawn?: number; watcher?: React.ReactNode; staff?: number};
const Clock: React.FC<{t: number; at?: LobbyLook['clock']; u: number}> = ({t, at = {h: 1, m: 10}, u}) => {
  const min = at.m + (at.run ?? 0) * u;
  const tick = Math.floor(t * 2) * 6 + ease(((t * 2) % 1) * 5) * 6;
  return (
    <g transform="translate(-500 330)">
      <Lift h={13}><Paper d={oval(0, 0, 168, 168)} fill="#7a4c39" /></Lift>
      <Paper d={oval(0, 0, 143, 143)} fill="#f3e8cf" />
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={-5} y={-130} width={10} height={i % 3 ? 16 : 32} fill="#3a3550" transform={`rotate(${i * 30})`} />
      ))}
      <g transform={`rotate(${at.h * 30 + min / 2})`}><Lift h={5}><Paper d="M-10 18 L10 18 L7 -70 L0 -82 L-7 -70Z" fill="#3a3550" /></Lift></g>
      <g transform={`rotate(${min * 6})`}><Lift h={5}><Paper d="M-8 22 L8 22 L5 -112 L0 -124 L-5 -112Z" fill="#3a3550" /></Lift></g>
      <g transform={`rotate(${tick})`}><path d="M-2.5 34 H2.5 L1.5 -122 H-1.5Z" fill="#d7743e" /></g>
      <circle r={12} fill="#d7743e" />
    </g>
  );
};

const Dawn: React.FC<{x: number; y: number; w: number; h: number; k: number}> = ({x, y, w, h, k}) => k > 0 ? <g opacity={k}><defs><linearGradient id="dawnsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fa6d8" /><stop offset="1" stopColor="#ffb978" /></linearGradient></defs><rect x={x} y={y} width={w} height={h} fill="url(#dawnsky)" /></g> : null;

const Door: React.FC<{t: number; open: number; dawn: number}> = ({t, open, dawn}) => {
  const {x, y, w, h} = DOOR;
  const swing = 1 - open * 0.78;
  return (
    <g>
      <Lift h={10}><Paper d={rect(x - 34, y - 38, w + 68, h + 38)} fill="#6b4233" /></Lift>
      <clipPath id="doorway"><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath="url(#doorway)">
        <Paper d={rect(x, y, w, h)} fill="#1c2c5e" edge={0} /><Dawn x={x} y={y} w={w} h={h} k={dawn} />
        <Paper d={`M${x} ${y + 560} Q${x + 200} ${y + 470} ${x + w} ${y + 540} V${y + h} H${x}Z`} fill="#4a69ad" />
        <Paper d={pine(x + 330, y + 640, 1.7)} fill="#30508a" />
        <Paper d={`M${x} ${y + 690} Q${x + 220} ${y + 620} ${x + w} ${y + 670} V${y + h} H${x}Z`} fill="#c7d6f2" />
        <SnowField t={t} x={x} y={y} w={w} h={h} n={46} />
        <g transform={`translate(${x} 0) scale(${swing} 1)`}>
          <Lift h={8}>
            <Paper d={`${rect(0, y, w, h)} M54 ${y + 60} V${y + 440} H${w - 54} V${y + 60}Z`} fill="#a8553f" />
            <Paper d={rect(54, y + 520, w - 108, 290, 2)} fill="#8f4634" />
            <Paper d={oval(w - 40, y + 480, 15, 15)} fill="#e2ad45" />
          </Lift>
        </g>
      </g>
      <Paper d={rect(x - 20, FLOOR + 4, w + 60, 60, 6)} fill="#4b6b78" />
    </g>
  );
};

const Board: React.FC<{on: number; text: string; title: string}> = ({on, text, title}) => (
  <g>
    <path d="M560 -900 V240 M840 -900 V240" stroke="#1f2c4a" strokeWidth={6} />
    <Lift h={12}><Paper d={round(496, 226, 408, 212, 14)} fill="#1b2340" edge={0.3} /></Lift>
    <text x={700} y={290} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={50} letterSpacing={6} fill="#c8d2ea">{title}</text>
    <Paper d={round(520, 312, 360, 104, 8)} fill="#0e1328" />
    <text x={700} y={393} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={86} letterSpacing={5} fill={on > 0.5 ? (text === 'DELAYED' ? '#ff7a5c' : '#ffd257') : '#2b3252'}>{text}</text>
  </g>
);

/** Added after the lighting, so the sign really shines. */
export const BoardGlow: React.FC<{on: number; text?: string}> = ({on, text = 'ON TIME'}) => (
  <g opacity={on} style={{mixBlendMode: 'screen'}}>
    <defs><radialGradient id="led"><stop offset="0" stopColor="#ffb52e" stopOpacity=".6" /><stop offset="1" stopColor="#ff9a1f" stopOpacity="0" /></radialGradient></defs>
    <ellipse cx={700} cy={364} rx={360} ry={210} fill="url(#led)" />
    <text x={700} y={393} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={86} letterSpacing={5} fill={text === 'DELAYED' ? '#ff6a4a' : '#ffc23d'}>{text}</text>
  </g>
);

const poster = (x: number, fill: string, art: React.ReactNode) => (
  <Lift h={5} transform={`translate(${x} 430)`}><Paper d={rect(0, 0, 210, 290, 2)} fill={fill} />{art}</Lift>
);

export const LobbyBack: React.FC<{t: number; u: number; door: number; sign: number; look: LobbyLook}> = ({t, u, door, sign, look}) => (
  <g>
    <Paper d={rect(L, -1100, W, 2700)} fill="#3a5f86" edge={0} />
    {Array.from({length: 38}, (_, i) => <path key={i} d={rect(L + i * 130, -1100, 5, 2150)} fill="#2c4b70" opacity={0.55} />)}
    <Paper d={rect(L, 1010, W, 470)} fill="#2f4c6c" />
    <Lift h={5}><Paper d={rect(L, 996, W, 20)} fill="#54789c" /></Lift>
    <Paper d={rect(L, FLOOR, W, 1700)} fill="#8d7466" />
    {Array.from({length: 26}, (_, i) => <path key={i} d={`M${L + i * 200} ${FLOOR} L${L + i * 200 - 160 + i * 14} 3100`} stroke="#765f54" strokeWidth={5} opacity={0.6} />)}
    <Lift h={6}><Paper d={rect(L, FLOOR - 34, W, 36)} fill="#233a56" /></Lift>
    <Clock t={t} at={look.clock} u={u} />
    <Door t={t} open={door} dawn={look.dawn ?? 0} />
    {/* the back room */}
    <g>
      <Lift h={10}><Paper d={rect(-1374, 612, 428, 868)} fill="#3d2c33" /></Lift><Paper d={rect(-1344, 642, 368, 838)} fill="#6e5a4c" />
      {(look.staff ?? 0) > 0 && <g opacity={look.staff}><rect x={-1344} y={1462} width={368} height={18} fill="#ffcf73" /><path d="M-1344 1480 H-976 L-900 1640 H-1420Z" fill="#ffcf73" opacity={0.55} /><rect x={-1350} y={642} width={8} height={838} fill="#ffcf73" /></g>}
      <Paper d={rect(-1290, 760, 260, 90)} fill="#d9a23c" /><text x={-1160} y={826} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight={700} fontSize={64} letterSpacing={6} fill="#2a1d1f">STAFF</text><Paper d={oval(-1012, 1080, 16, 16)} fill="#e2ad45" />
    </g>
    {poster(60, '#d9a24a', <g><Paper d="M20 190 L80 90 L118 150 L146 110 L190 190Z" fill="#4a69ad" /><Paper d={rect(20, 190, 170, 60)} fill="#c7d6f2" /></g>)}
    {poster(1080, '#6ea39a', <g><Paper d={round(34, 110, 142, 92, 14)} fill="#f3e8cf" /><Paper d={`${oval(70, 206, 18, 18)} ${oval(142, 206, 18, 18)}`} fill="#33293a" /></g>)}
    <Board on={sign} text={look.board ?? 'ON TIME'} title={look.boardTitle ?? 'LAKE BUS'} />
    {/* bench */}
    <Lift h={12}>
      <Paper d={rect(1330, 1010, 1520, 66, 3)} fill="#9a6246" /><Paper d={rect(1330, 1096, 1520, 66, 3)} fill="#8a5842" /><Paper d={rect(1330, 1182, 1520, 66, 3)} fill="#9a6246" />
      <Paper d={rect(1310, 1336, 1560, 60, 3)} fill="#b57a55" />
      {[1370, 2060, 2760].map((x) => <Paper key={x} d={rect(x, 1392, 54, 250)} fill="#5e3a30" />)}
    </Lift>
    {/* big window behind the bench */}
    <g>
      <clipPath id="lobbywin"><rect x={1420} y={330} width={1340} height={430} /></clipPath>
      <g clipPath="url(#lobbywin)">
        <Paper d={rect(1420, 330, 1340, 430)} fill="#1c2c5e" edge={0} /><Dawn x={1420} y={330} w={1340} h={430} k={look.dawn ?? 0} />
        <Paper d="M1400 640 Q1700 540 2050 620 T2800 590 V800 H1400Z" fill="#4a69ad" />
        {[1500, 1720, 2220, 2480, 2660].map((x, i) => <Paper key={x} d={pine(x, 740, 1 + (i % 3) * 0.2)} fill="#30508a" />)}
        {look.watcher}
        <SnowField t={t} x={1420} y={330} w={1340} h={430} n={60} />
      </g>
      <Lift h={8}><Paper fill="#7a4c39" d={`${rect(1396, 306, 1388, 26)} ${rect(1396, 756, 1388, 32)} ${rect(1396, 330, 26, 430)} ${rect(2758, 330, 26, 430)} ${rect(1850, 330, 16, 430)} ${rect(2310, 330, 16, 430)}`} /></Lift>
    </g>
  </g>
);

export const doorAt = (t: number, keys: {t: number; open: number}[] = []) =>
  keys.reduce((o, k) => (t < k.t ? o : o + (k.open - o) * ease((t - k.t) / 0.45)), 0);
export const signAt = (t: number, off?: {t: number}) => {
  if (!off || t < off.t) return 1;
  const u = t - off.t;
  return u < 0.05 ? 0.2 : u < 0.1 ? 0.9 : clamp(0.6 - (u - 0.1) * 8);
};
