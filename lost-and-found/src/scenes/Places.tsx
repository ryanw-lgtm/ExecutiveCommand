import React from 'react';
import {clamp, ease, lerp, rand} from '../lib/motion.ts';
import {Lift, oval, Paper, rect, round} from '../lib/Paper.tsx';
import {SnowField} from './Lobby.tsx';
import {pine} from './Station.tsx';

/** The rest of the season's places. */

export const Fumes: React.FC<{t: number; x: number; y: number; k: number; n?: number}> = ({t, x, y, k, n = 11}) => (
  <g opacity={k}>{Array.from({length: n}, (_, i) => {
    const p = (t * 0.17 + i / n) % 1;
    const s = 0.5 + p * 2.3;
    return <g key={i} transform={`translate(${x + p * 560 + Math.sin(t * 1.3 + i * 2) * 30} ${y - Math.sin(p * 2.4) * 170 + (i % 3) * 34}) scale(${s}) rotate(${Math.sin(t + i) * 14})`} opacity={0.75 * Math.sin(p * Math.PI)}><Paper d="M-60 0 Q-64 -34 -26 -34 Q-10 -60 22 -42 Q62 -46 60 -8 Q58 22 20 16 Q-8 34 -30 16 Q-58 20 -60 0Z" fill="#b9cf7a" /></g>;
  })}</g>
);

export const Backroom: React.FC<{t: number; heat: number; fumes: number}> = ({t, heat, fumes}) => (
  <g>
    <Paper d={rect(-700, -600, 2600, 2300)} fill="#4a5d63" edge={0} />
    {Array.from({length: 22}, (_, i) => <path key={i} d={rect(-690 + i * 120, -600, 5, 2000)} fill="#3a4b52" opacity={0.6} />)}
    <Paper d={rect(-700, 1340, 2600, 1400)} fill="#7d675c" />
    <Lift h={6}><Paper d={rect(-700, 1306, 2600, 38)} fill="#33434a" /></Lift>
    <path d="M190 -600 V780 M150 -600 V780" stroke="#8a5842" strokeWidth={22} />
    {/* calendar with no date, broom */}
    <Lift h={6}><Paper d={rect(600, 380, 210, 250, 3)} fill="#e9e4d6" /><Paper d={rect(600, 380, 210, 130)} fill="#6f9aa8" /><path d="M620 540 H790 M620 575 H790 M620 610 H740" stroke="#b9ac92" strokeWidth={8} /></Lift>
    {/* heater */}
    <Lift h={14}>
      <Paper d={round(50, 780, 290, 540, 24)} fill="#a8553f" /><Paper d={round(84, 900, 222, 260, 12)} fill="#2c2430" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={round(98, 926 + i * 56, 194, 26, 12)} fill={heat > 0.05 ? '#ff9a3c' : '#5b4a4f'} opacity={heat > 0.05 ? 0.55 + 0.45 * Math.sin(t * 5 + i) ** 2 : 1} />)}
      <Paper d={rect(84, 820, 222, 44)} fill="#d9a23c" /><path d="M70 1320 V1360 M320 1320 V1360" stroke="#2c2430" strokeWidth={20} />
      <Paper d="M300 880 L344 850 L338 900 L356 920 L306 936Z" fill="#2c2430" />
    </Lift>
    {/* cot */}
    <Lift h={12}>
      <Paper d={rect(400, 960, 30, 420)} fill="#33293a" /><Paper d={rect(1060, 1060, 30, 320)} fill="#33293a" />
      <Paper d={round(410, 1160, 680, 100, 26)} fill="#d9cdb4" /><Paper d={round(424, 1096, 210, 92, 40)} fill="#f3ead6" /><Paper d="M620 1140 Q860 1116 1092 1144 L1092 1290 L620 1282Z" fill="#53749f" /><path d="M640 1190 L1092 1196" stroke="#3f5a80" strokeWidth={10} />
    </Lift>
    <Fumes t={t} x={330} y={900} k={fumes} />
  </g>
);

type BusLook = {x: number; people?: number; door?: number; t: number; blur?: number};
/** Side view, nose to the left. Origin is the front bumper at road level. */
export const Bus: React.FC<BusLook> = ({x, people = 6, door = 0, t}) => (
  <g transform={`translate(${x} ${Math.sin(t * 34) * 1.6})`}>
    <Lift h={16}>
      <Paper d="M0 -120 Q-6 -430 40 -520 Q60 -560 120 -560 L1560 -560 Q1600 -560 1600 -520 L1600 -70 L0 -70Z" fill="#c33d3a" edge={0.3} />
      <Paper d={rect(0, -214, 1600, 40)} fill="#f3e6cd" /><Paper d={rect(8, -110, 1592, 46)} fill="#8f2b2c" />
    </Lift>
    <Paper d="M22 -470 Q36 -506 70 -506 L150 -506 L150 -250 L14 -250Z" fill="#ffe3a0" />
    {Array.from({length: 6}, (_, i) => { const wx = 400 + i * 196; return <g key={i}><Paper d={round(wx, -500, 170, 220, 14)} fill="#ffe3a0" />{i < people && <Paper d={`${oval(wx + 86, -390, 40, 48)} M${wx + 20} -280 Q${wx + 24} -346 ${wx + 86} -346 Q${wx + 148} -346 ${wx + 152} -280Z`} fill="#5b4a5f" edge={0} />}</g>; })}
    {/* door */}
    <Paper d={rect(190, -506, 160, 426)} fill={door > 0.02 ? '#ffedc0' : '#7fb4d8'} />
    <Lift h={5}><Paper d={rect(190, -506, 78 * (1 - door * 0.8), 426)} fill="#a32f30" /><Paper d={rect(350 - 78 * (1 - door * 0.8), -506, 78 * (1 - door * 0.8), 426)} fill="#a32f30" /></Lift>
    <g fontFamily="Barlow Condensed" fontWeight={700} fontSize={54} letterSpacing={8}><Paper d={rect(700, -272, 420, 52)} fill="#1b2340" /><text x={910} y={-230} textAnchor="middle" fill="#ffd257">HARLOW LINE</text></g>
    {[250, 1300].map((wx) => <g key={wx}><Lift h={6}><Paper d={oval(wx, -52, 92, 92)} fill="#23202c" /><Paper d={oval(wx, -52, 46, 46)} fill="#aeb7ca" /></Lift><path d={`M${wx - 36} -52 H${wx + 36} M${wx} -88 V-16`} stroke="#5b6276" strokeWidth={9} transform={`rotate(${-(x * 0.6) % 360} ${wx} -52)`} /></g>)}
    <Paper d={oval(16, -150, 22, 30)} fill="#fff3c4" />
  </g>
);
export const Headlights: React.FC<{x: number; k?: number}> = ({x, k = 1}) => (
  <g opacity={k} style={{mixBlendMode: 'screen'}}>
    <defs><linearGradient id="cone" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#ffe9b0" stopOpacity=".85" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient><radialGradient id="hl"><stop offset="0" stopColor="#fffbe8" /><stop offset=".3" stopColor="#ffe9b0" stopOpacity=".7" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient></defs>
    <path d={`M${x + 16} ${ROAD - 176} L${x - 1250} ${ROAD - 420} L${x - 1250} ${ROAD + 120} L${x + 16} ${ROAD - 124}Z`} fill="url(#cone)" />
    <circle cx={x + 10} cy={ROAD - 150} r={170} fill="url(#hl)" />
  </g>
);

export const ROAD = 1400;
/** Outside: station front, curb, road. The bus and people are layered on by the shot. */
export const LaneBack: React.FC<{t: number; lit: number; dawn?: number; watcher?: React.ReactNode}> = ({t, lit, dawn = 0, watcher}) => (
  <g>
    <Paper d={rect(-2200, -900, 5200, 2500)} fill="#1a2856" edge={0} />
    <rect x={-2200} y={-900} width={5200} height={2500} fill="#f2a56b" opacity={dawn * 0.55} />
    <Paper d="M-2200 760 Q-1300 520 -500 700 T1100 640 T3000 700 V1300 H-2200Z" fill="#33508c" />
    {[-1500, -1240, -900, 1150, 1420, 1800, 2200].map((x, i) => <Paper key={x} d={pine(x, 1040, 2 + (i % 3) * 0.6)} fill="#28437a" />)}
    <Lift h={12}>
      <Paper d={rect(-640, 380, 1700, 760)} fill="#7b5140" /><Paper d="M-720 390 L-640 250 L1060 250 L1140 390Z" fill="#dfe8fa" /><Paper d={rect(-700, 386, 1820, 30)} fill="#5e3a30" />
    </Lift>
    {[-560, 560].map((x) => <g key={x}><Lift h={6}><Paper d={rect(x - 16, 554, 412, 372)} fill="#5e3a30" /></Lift><Paper d={rect(x, 570, 380, 340)} fill={lit > 0.5 ? '#ffd98a' : '#1b2546'} />{x > 0 && watcher && <g><clipPath id="stationwin"><rect x={x} y={570} width={380} height={340} /></clipPath><g clipPath="url(#stationwin)">{watcher}</g></g>}<Paper d={`${rect(x + 184, 570, 12, 340)} ${rect(x, 730, 380, 12)}`} fill="#5e3a30" /></g>)}
    <Paper d={rect(-60, 560, 330, 580)} fill="#a8553f" /><Paper d={rect(-20, 610, 250, 240)} fill={lit > 0.5 ? '#ffd98a' : '#1b2546'} />
    <Lift h={8}><Paper d={round(-110, 430, 440, 92, 8)} fill="#23406b" /><text x={110} y={496} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={48} fill={lit > 0.5 ? '#fff0c4' : '#55648c'}>HARLOW JCT</text></Lift>
    <Paper d={rect(-2200, 1130, 5200, 130)} fill="#c7d6f2" /><Lift h={6}><Paper d={rect(-2200, 1240, 5200, 36)} fill="#8f98b4" /></Lift>
    <Paper d={rect(-2200, 1274, 5200, 1500)} fill="#3b4468" />
    <path d="M-2200 1560 H3000" stroke="#d9c98a" strokeWidth={16} strokeDasharray="150 110" opacity={0.55} />
    <Paper d="M-2200 1274 Q-1200 1312 -300 1280 T1500 1290 T3000 1276 V1262 H-2200Z" fill="#dfe8fa" edge={0} />
  </g>
);
export const LaneSnow: React.FC<{t: number}> = ({t}) => <SnowField t={t} x={-1200} y={-300} w={3400} h={2300} n={150} size={1.5} />;

const seat = (x: number, y: number, s: number, f: string) => <g transform={`translate(${x} ${y}) scale(${s})`}><Lift h={12}><Paper d={round(-240, 0, 480, 900, 60)} fill={f} edge={0.25} /><Paper d={round(-200, 34, 400, 120, 40)} fill="#35628f" edge={0.1} /></Lift></g>;
export const ROWS = [{y: 610, s: 0.42}, {y: 750, s: 0.6}, {y: 960, s: 0.84}];
/** Looking down the bus from the driver's end. slots[row] is drawn sitting in that row. */
export const BusInside: React.FC<{t: number; moving: number; slots: React.ReactNode[]}> = ({t, moving, slots}) => (
  <g>
    <Paper d={rect(-700, -600, 2500, 3200)} fill="#6d5a4d" edge={0} />
    <Paper d="M-700 -600 H1800 L700 420 H220Z" fill="#8a7360" /><Paper d="M-700 -600 L220 420 V900 L-700 1500Z" fill="#76604f" /><Paper d="M1800 -600 L700 420 V900 L1800 1500Z" fill="#76604f" /><Paper d="M220 420 H700 V900 H220Z" fill="#5a4a42" />
    <Paper d={round(300, 470, 320, 180, 20)} fill="#1c2c5e" />
    {([[-1], [1]] as const).map(([d]) => [0, 1, 2].map((i) => { const a = 0.1 + i * 0.29, b = a + 0.22; const X = (p: number) => 459 + d * (239 + p * 1000); const top = (p: number) => 470 - p * 640, bot = (p: number) => 690 + p * 260; const id = `bw${d}${i}`; return <g key={id}><clipPath id={id}><path d={`M${X(a)} ${top(a)} L${X(b)} ${top(b)} L${X(b)} ${bot(b)} L${X(a)} ${bot(a)}Z`} /></clipPath><g clipPath={`url(#${id})`}><rect x={-700} y={-600} width={2500} height={2200} fill="#1c2c5e" />{Array.from({length: 26}, (_, k) => { const p = (rand(k + i * 30) + t * (0.12 + moving * 0.9)) % 1; const xx = X(p * 0.95); return <rect key={k} x={xx} y={lerp(top(p), bot(p), rand(k * 3 + i))} width={(5 + p * 14) * (1 + moving * 2)} height={5 + p * 8} fill="#dfe8fa" opacity={0.8} />; })}</g></g>; }))}
    {[0, 1, 2].map((i) => <ellipse key={i} cx={459} cy={300 - i * 190} rx={70 + i * 50} ry={16 + i * 12} fill="#ffe9b0" opacity={0.9} />)}
    <Paper d="M360 900 L558 900 L820 2600 L100 2600Z" fill="#3b3140" />
    {ROWS.map((r, i) => <g key={i}>{slots[i]}{[-1, 1].map((d) => <g key={d}>{seat(459 + d * [150, 225, 330][i], r.y + 250 * r.s, r.s * 0.92, ['#234a73', '#285582', '#2f6091'][i])}</g>)}</g>)}
  </g>
);

/** Through the windshield at night. near: 0 far sign, 1 close. arrow: which signal is lit. */
export const Road: React.FC<{t: number; near: number; left: number; right: number}> = ({t, near, left, right}) => {
  const s = 0.55 + near * 0.6;
  const arrow = (d: -1 | 1, on: number) => <g transform={`translate(${459 + d * 170} 1205) scale(${d} 1)`}><Paper d={round(-120, -92, 240, 184, 22)} fill="#11152a" /><path d="M-70 -28 L6 -28 L6 -66 L82 0 L6 66 L6 28 L-70 28Z" fill={on > 0.5 ? '#6ff08c' : '#24403a'} style={on > 0.5 ? {filter: 'drop-shadow(0 0 22px #6ff08c)'} : undefined} /></g>;
  return (
    <g>
      <Paper d={rect(-400, -500, 1900, 3000)} fill="#141f49" edge={0} />
      <Paper d="M-400 700 Q100 560 459 690 T1500 640 V1300 H-400Z" fill="#26407a" />
      <Paper d="M380 740 L540 740 L1600 1500 L-700 1500Z" fill="#39436b" />
      {[0, 1, 2, 3].map((i) => { const p = ((i / 4 + t * 0.5) % 1) ** 2; return <path key={i} d={`M${455 - p * 14} ${742 + p * 640} h${8 + p * 30} v${10 + p * 100} h${-8 - p * 34}Z`} fill="#d9c98a" />; })}
      {[-1, 1].map((d) => [0, 1, 2].map((i) => { const p = ((i / 3 + t * 0.33) % 1) ** 2; return <Paper key={`${d}${i}`} d={pine(459 + d * (170 + p * 900), 780 + p * 420, 0.5 + p * 4)} fill="#1d3463" />; }))}
      <g transform={`translate(459 ${640 - near * 60}) scale(${s})`}>
        <path d="M-300 0 V420 M300 0 V420" stroke="#5e6b86" strokeWidth={20} />
        <Lift h={12}><Paper d={round(-400, -230, 800, 330, 20)} fill="#2f7a55" edge={0.4} /><path d={round(-384, -214, 768, 298, 14)} fill="none" stroke="#e8f3ea" strokeWidth={7} /><path d="M0 -206 V76" stroke="#e8f3ea" strokeWidth={5} />
          <g fontFamily="Barlow Condensed" fontWeight={700} fill="#f3fbf4" textAnchor="middle"><text x={-192} y={-116} fontSize={92}>BRIDGE</text><text x={-192} y={36} fontSize={110}>← 12</text><text x={192} y={-116} fontSize={82}>LONG WAY</text><text x={192} y={36} fontSize={110}>50 →</text></g></Lift>
      </g>
      {Array.from({length: 90}, (_, i) => { const p = (rand(i) + t * 0.75) % 1; const a = rand(i + 50) * 6.283; const r = p * p * 1300; return <rect key={i} x={459 + Math.cos(a) * r} y={700 + Math.sin(a) * r * 1.2} width={3 + p * 15} height={3 + p * 15} fill="#e4ecfb" opacity={clamp(p * 2)} />; })}
      <Lift h={-12}><Paper d="M-400 1080 Q459 1010 1500 1080 V2600 H-400Z" fill="#2b2434" /></Lift>
      {arrow(-1, left)}{arrow(1, right)}
      <Lift h={14}><path d="M-60 2150 A560 560 0 0 1 978 2150" stroke="#17121f" strokeWidth={70} fill="none" /></Lift>
    </g>
  );
};

/** The driver's mirror. Children are the reflection. */
export const RearView: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => (
  <g>
    <Paper d={rect(-400, -500, 1900, 3000)} fill="#141f49" edge={0} /><Paper d="M-400 1180 Q200 1040 700 1130 T1500 1090 V2500 H-400Z" fill="#22396e" />
    {Array.from({length: 90}, (_, i) => { const p = (rand(i) + t * 0.6) % 1; const a = rand(i + 50) * 6.283; const r = p * p * 1500; return <rect key={i} x={459 + Math.cos(a) * r} y={900 + Math.sin(a) * r} width={3 + p * 12} height={3 + p * 12} fill="#cfdcf6" opacity={clamp(p * 2)} />; })}
    <path d="M459 -500 V320" stroke="#17121f" strokeWidth={44} />
    <Lift h={20}><Paper d={round(10, 300, 898, 720, 120)} fill="#17121f" /></Lift>
    <clipPath id="rv"><path d={round(40, 330, 838, 660, 95)} /></clipPath>
    <g clipPath="url(#rv)"><Paper d={rect(0, 300, 1000, 800)} fill="#5a4a42" /><Paper d={round(330, 330, 420, 170, 20)} fill="#1c2c5e" />{seat(230, 560, 0.9, '#285582')}{seat(700, 560, 0.9, '#285582')}{children}<path d="M160 300 L330 300 L130 1000 L-40 1000Z" fill="#cfe0ff" opacity={0.08} /></g>
  </g>
);

/** Where the tags come from. */
const Blank: React.FC<{x: number; y: number; s: number; r: number; f: string}> = ({x, y, s, r, f}) => <g transform={`translate(${x} ${y - 900 * s}) rotate(${r})`}><path d={`M0 0 V${900 * s}`} stroke="#d9b77c" strokeWidth={3.5 * s + 1} opacity={0.6} /><g transform={`translate(0 ${900 * s}) scale(${s})`}><Lift h={8}><Paper d="M-60 0 L60 0 L96 36 L94 200 L-94 200 L-96 36Z" fill={f} /><circle cy={22} r={10} fill="#3a2a2c" /></Lift></g></g>;
export const TagRoomBack: React.FC<{t: number}> = ({t}) => (
  <g><Paper d={rect(-1000, -900, 3000, 3600)} fill="#151a3a" edge={0} />
    {Array.from({length: 46}, (_, i) => <Blank key={i} x={-420 + rand(i) * 1800} y={60 + rand(i + 60) * 900} s={0.3 + rand(i + 9) * 0.22} r={Math.sin(t * 0.7 + i) * 2} f={i % 2 ? '#5b5570' : '#6d6377'} />)}
    {Array.from({length: 16}, (_, i) => <Blank key={i} x={-260 + rand(i + 200) * 1500} y={90 + rand(i + 260) * 420} s={0.55 + rand(i + 9) * 0.2} r={Math.sin(t * 0.9 + i * 2) * 3} f="#a08868" />)}
    <Paper d={rect(-1000, 1420, 3000, 1400)} fill="#2a2440" /></g>
);
export const Desk: React.FC = () => (
  <g><Lift h={14}><Paper d={rect(-60, 1120, 1040, 60)} fill="#b57a55" edge={0.4} /><Paper d={rect(-20, 1178, 960, 700)} fill="#6b4233" /></Lift>
    <Lift h={8}><Paper d={rect(120, 1090, 200, 32, 3)} fill="#e3bd80" /><Paper d={rect(130, 1066, 190, 26, 3)} fill="#eac588" /></Lift>
    <Lift h={10}><Paper d={rect(806, 860, 14, 262)} fill="#2c2430" /><Paper d={oval(812, 1120, 60, 12)} fill="#2c2430" /><Paper d="M740 880 L884 880 L850 790 L774 790Z" fill="#dfa53a" /></Lift></g>
);
export const TagRoomFront: React.FC<{t: number}> = ({t}) => (
  <g><defs><radialGradient id="desklamp" gradientUnits="userSpaceOnUse" cx={700} cy={930} r={980}><stop offset="0" stopColor="#fff6dd" /><stop offset=".35" stopColor="#ffdf9f" /><stop offset=".7" stopColor="#8a83b5" /><stop offset="1" stopColor="#3a3f78" /></radialGradient></defs>
    <rect x={-1000} y={-900} width={3000} height={3600} fill="url(#desklamp)" style={{mixBlendMode: 'multiply'}} /><circle cx={812} cy={900} r={260} fill="#ffcf73" opacity={0.2} style={{mixBlendMode: 'screen', filter: 'blur(40px)'}} />
    <Blank x={-20} y={250} s={1} r={Math.sin(t) * 3} f="#eac588" /><Blank x={960} y={180} s={1.05} r={Math.sin(t + 2) * 3} f="#eac588" /></g>
);

/** Snow through the roof, onto the bench. u is seconds since it let go. */
export const Avalanche: React.FC<{u: number; x: number; t: number}> = ({u, x, t}) => {
  const p = clamp(u / 0.28);
  return (
    <g>{u < 0.3 && Array.from({length: 16}, (_, i) => { const q = (rand(i) + t * 0.9) % 1; return <rect key={i} x={x + (rand(i + 5) - 0.5) * 420} y={-200 + q * 1500} width={9} height={9} fill="#eef3ff" opacity={0.9} />; })}
      {u >= 0 && <g transform={`translate(${x} ${lerp(-900, 0, p * p)})`}><Lift h={12}><Paper d="M-470 1650 Q-500 1330 -330 1210 Q-240 1010 -60 1050 Q90 900 230 1070 Q380 1130 400 1310 Q500 1420 480 1650Z" fill="#dfe8fa" edge={0.4} /><Paper d="M-420 1650 Q-380 1400 -200 1380 Q-40 1240 130 1370 Q330 1400 420 1650Z" fill="#f6f9ff" /><Paper d="M-260 1110 L-60 960 L-20 1010 L-220 1160Z" fill="#6b4233" /><Paper d="M120 1000 L300 1130 L270 1170 L90 1050Z" fill="#8a5842" /></Lift></g>}
      {u >= 0.24 && u < 1.8 && Array.from({length: 26}, (_, i) => { const a = rand(i) * Math.PI; const v = (u - 0.24) * (300 + rand(i + 3) * 700); return <g key={i} opacity={1 - (u - 0.24) / 1.56}><Paper d={oval(x + Math.cos(a) * v, 1450 - Math.sin(a) * v * 0.6 + (u - 0.24) ** 2 * 300, 26 + rand(i) * 40, 22 + rand(i) * 34)} fill="#eef3ff" /></g>; })}
    </g>
  );
};

/** A paper shadow play inside a watch. */
export const WatchPlay: React.FC<{t: number; scene: number; children: React.ReactNode}> = ({scene, children}) => (
  <g><Paper d={rect(-600, -600, 2200, 3200)} fill="#2a1d1c" edge={0} />
    <Lift h={20}><path d="M459 170 V60" stroke="#b98a2c" strokeWidth={90} /><circle cy={-20} cx={459} r={90} fill="none" stroke="#d9a83c" strokeWidth={40} /><Paper d={oval(459, 760, 590, 590)} fill="#d9a83c" edge={0.4} /><Paper d={oval(459, 760, 530, 530)} fill="#a87a22" /></Lift>
    <clipPath id="wplay"><circle cx={459} cy={760} r={505} /></clipPath>
    <g clipPath="url(#wplay)"><Paper d={rect(-200, 200, 1400, 1200)} fill="#f0b95c" /><circle cx={459} cy={620} r={330} fill="#ffdf9a" opacity={0.7} />
      {scene === 0 ? <Paper d={`${rect(60, 1010, 800, 40)} ${rect(100, 1050, 40, 200)} ${rect(780, 1050, 40, 200)} ${rect(60, 880, 800, 34)}`} fill="#1b1220" edge={0} /> : <path d="M459 200 V330 M399 380 L519 380 L489 330 L429 330Z" stroke="#1b1220" strokeWidth={8} fill="#1b1220" />}
      <g style={{filter: 'brightness(0.09)'}}>{children}</g>
      {scene === 1 && <Paper d={rect(-200, 1040, 1400, 400)} fill="#1b1220" edge={0} />}
      <path d="M-200 1240 H1200 V1500 H-200Z" fill="#1b1220" /></g>
    {Array.from({length: 12}, (_, i) => <rect key={i} x={452} y={268} width={14} height={i % 3 ? 26 : 50} fill="#3a2a18" transform={`rotate(${i * 30} 459 760)`} opacity={0.7} />)}
  </g>
);
export const glowAt = (keys: {t: number; v: number}[] | undefined, t: number, d: number) => (keys ?? []).reduce((o, k, i) => (t < k.t ? o : lerp(o, k.v, i === 0 && k.t <= 0 ? 1 : ease((t - k.t) / ((k as any).dur ?? 0.3)))), d);

/** The river bridge, iced over and empty. ice: 0 to 1. */
export const RiverBridge: React.FC<{t: number; ice: number}> = ({t, ice}) => (
  <g><Paper d={rect(-600, -600, 2300, 3300)} fill="#1a2856" edge={0} /><Paper d="M-600 700 Q0 500 500 660 T1700 600 V1300 H-600Z" fill="#28437a" />
    {[-60, 160, 780, 980].map((x, i) => <Paper key={x} d={pine(x, 860, 1.5 + (i % 2) * 0.5)} fill="#1d3463" />)}
    <Paper d={rect(-600, 1130, 2300, 1500)} fill="#223c78" edge={0} />{[1230, 1330, 1450].map((y, i) => <path key={y} d={`M${-100 + i * 160} ${y} h240 M${400 + i * 90} ${y + 40} h300`} stroke="#4a69ad" strokeWidth={9} strokeLinecap="round" />)}
    <Lift h={14}><path d="M-600 760 Q-60 440 459 760 Q980 440 1700 760" stroke="#a8553f" strokeWidth={34} fill="none" />{Array.from({length: 20}, (_, i) => <path key={i} d={`M${-560 + i * 112} 900 V${760 - Math.abs(Math.sin(((i * 112 - 1019) / 1030) * Math.PI)) * 150}`} stroke="#8f4634" strokeWidth={15} />)}<Paper d={rect(-600, 890, 2300, 70)} fill="#6b4233" /><Paper d={rect(190, 950, 90, 420)} fill="#4d3a3c" /><Paper d={rect(660, 950, 90, 420)} fill="#4d3a3c" /></Lift>
    <g opacity={ice}><Paper d={`M-600 880 H1700 V900 ${Array.from({length: 46}, (_, i) => `L${1680 - i * 50} ${912 + rand(i) * 90} L${1655 - i * 50} 902`).join(' ')} Z`} fill="#d8ecff" edge={0.6} /><path d="M-600 884 H1700" stroke="#ffffff" strokeWidth={12} /></g>
    <SnowField t={t} x={-200} y={-200} w={1500} h={2300} n={130} size={1.6} />
  </g>
);
