import React from 'react';
import {rand} from '../lib/motion.ts';
import {Lift, oval, Paper, rect, round} from '../lib/Paper.tsx';

const WIN = {x: 34, y: 420, w: 262, h: 560};

export const pine = (x: number, y: number, s: number) =>
  `M${x} ${y - 150 * s} L${x + 34 * s} ${y - 92 * s} L${x + 20 * s} ${y - 94 * s} L${x + 50 * s} ${y - 44 * s} L${x + 28 * s} ${y - 47 * s} L${x + 62 * s} ${y} L${x - 60 * s} ${y} L${x - 28 * s} ${y - 46 * s} L${x - 48 * s} ${y - 42 * s} L${x - 20 * s} ${y - 94 * s} L${x - 33 * s} ${y - 90 * s}Z`;

const Snow: React.FC<{t: number; layer: number}> = ({t, layer}) => (
  <g>
    {Array.from({length: 26}, (_, i) => {
      const s = i + layer * 100;
      const speed = 62 + layer * 40 + rand(s) * 30;
      const y = WIN.y - 20 + ((rand(s + 7) * 620 + t * speed) % 620);
      const x = WIN.x + ((rand(s + 3) * 320 + Math.sin(t * 0.9 + s) * 12 + t * 14) % 320) - 20;
      const r = 2.6 + layer * 1.7 + rand(s + 9) * 2;
      return <path key={i} d={rect(x, y, r * 2, r * 2, r * 0.5)} fill={layer ? '#eef3ff' : '#a9bbe4'} />;
    })}
  </g>
);

/** Night outside. */
export const Window: React.FC<{t: number}> = ({t}) => {
  const {x, y, w, h} = WIN;
  return (
    <g>
      <clipPath id="win"><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath="url(#win)">
        <Paper d={rect(x, y, w, h)} fill="#1c2c5e" edge={0} />
        <Paper d={oval(x + 176, y + 104, 34, 34)} fill="#d5def5" />
        <Paper d={`M${x} ${y + 330} Q${x + 90} ${y + 250} ${x + 190} ${y + 312} T${x + w} ${y + 290} V${y + h} H${x}Z`} fill="#4a69ad" />
        <Snow t={t} layer={0} />
        <Paper d={pine(x + 46, y + 440, 1)} fill="#253f70" />
        <Paper d={pine(x + 122, y + 424, 0.72)} fill="#30508a" />
        {/* the lake */}
        <Paper d={`M${x} ${y + 402} L${x + w} ${y + 384} V${y + 470} H${x}Z`} fill="#8fb0dc" edge={0.3} />
        <Lift h={6}><Paper d={`M${x} ${y + 446} Q${x + 80} ${y + 408} ${x + 168} ${y + 446} T${x + w} ${y + 436} V${y + h} H${x}Z`} fill="#c7d6f2" /></Lift>
        <Snow t={t} layer={1} />
      </g>
      <Lift h={8}>
        <Paper fill="#7a4c39" d={`${rect(x - 24, y - 24, w + 48, 26)} ${rect(x - 24, y + h - 4, w + 48, 34)} ${rect(x - 22, y, 24, h)} ${rect(x + w - 2, y, 24, h)}`} />
        <Paper fill="#6b4233" d={`${rect(x + w / 2 - 6, y, 12, h)} ${rect(x, y + 246, w, 12)}`} />
      </Lift>
      <Paper d={`M${x - 20} ${y + h - 4} Q${x + 60} ${y + h - 26} ${x + 120} ${y + h - 6} T${x + w + 14} ${y + h - 4}Z`} fill="#e4ecfb" />
    </g>
  );
};

/** A plain claim tag on a shelf item. */
const Claim: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 8}) => (
  <Lift h={3} transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M0 -16 L0 2" stroke="#d9b77c" strokeWidth={3} />
    <Paper d="M-8 0 L8 0 L15 9 L15 42 L-15 42 L-15 9Z" fill="#e3bd80" />
    <path d="M-8 20H8M-8 29H5" stroke="#8a6239" strokeWidth={2.5} />
  </Lift>
);

const Shelf: React.FC<{y: number}> = ({y}) => (
  <Lift h={12}><Paper d={rect(700, y, 420, 24)} fill="#8a5842" /><Paper d={rect(700, y + 20, 420, 9)} fill="#5e3a30" /></Lift>
);

export const Wall: React.FC = () => (
  <g>
    <Paper d={rect(-300, -300, 1700, 2500)} fill="#3a5f86" edge={0} />
    {Array.from({length: 13}, (_, i) => <path key={i} d={rect(-280 + i * 130, -300, 5, 1500)} fill="#2c4b70" opacity={0.55} />)}
    <Paper d={rect(-300, 1010, 1700, 300)} fill="#2f4c6c" />
    <Lift h={5}><Paper d={rect(-300, 996, 1700, 20)} fill="#54789c" /></Lift>
  </g>
);

/** Walt's mug. On the shelf since the first episode. */
const ShelfMug: React.FC = () => <Lift h={5} transform="translate(902 1056) scale(.36)"><path d="M74 -144 Q138 -146 134 -92 Q130 -44 68 -48" stroke="#ded5c2" strokeWidth={24} fill="none" /><Paper d="M-84 -180 L84 -180 L76 0 L-76 0Z" fill="#f4ecdb" edge={0.4} /><text y={-48} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={116} fill="#3f6b58">W</text></Lift>;

export const Shelves: React.FC<{bare?: boolean; noMug?: boolean}> = ({bare, noMug}) => bare ? <g><Shelf y={542} /><Shelf y={800} /><Shelf y={1056} /><ShelfMug /></g> : (
  <g>
    {/* top shelf: suitcase and hat */}
    <Lift h={8}>
      <Paper d="M786 408 Q788 384 812 384 L866 384 Q888 385 888 408 L874 408 Q874 397 862 397 L814 397 Q800 397 800 408Z" fill="#3d2c33" />
      <Paper d={round(728, 406, 216, 138, 12)} fill="#a8653f" />
      <path d={`${rect(768, 406, 15, 138)} ${rect(890, 406, 15, 138)}`} fill="#7b452e" />
    </Lift>
    <Claim x={836} y={424} />
    <Lift h={7}><Paper d="M952 544 Q958 524 984 524 L990 474 Q1024 456 1056 474 L1062 524 Q1090 526 1096 544Z" fill="#59607f" /><path d="M986 508 L1060 508 L1062 524 L984 524Z" fill="#c79648" /></Lift>
    <Shelf y={542} />
    {/* middle: box of gloves, bear */}
    <Lift h={8}>
      <Paper d="M758 706 L770 648 Q780 634 792 648 L796 690 L812 640 Q824 628 834 642 L836 700Z" fill="#6f9aa8" />
      <Paper d="M838 710 L852 662 Q864 650 872 664 L880 712Z" fill="#c79648" />
      <Paper d={rect(734, 698, 178, 104, 2)} fill="#b98d5f" />
    </Lift>
    <Claim x={800} y={722} r={-6} />
    <Lift h={7}>
      <Paper d={oval(1000, 752, 48, 50)} fill="#8d6a55" />
      <Paper d={`${oval(964, 654, 16, 16)} ${oval(1036, 654, 16, 16)} ${oval(1000, 682, 46, 42)}`} fill="#9a7660" edge={0} />
      <Paper d={oval(1000, 696, 20, 15)} fill="#c9a888" />
      <circle cx={982} cy={674} r={5} fill="#26202c" /><circle cx={1018} cy={674} r={5} fill="#26202c" />
    </Lift>
    <Shelf y={800} />
    {/* bottom: umbrellas and a lantern case */}
    <Lift h={8}>
      <Paper d="M790 1058 L752 890 Q770 872 786 886 L812 1058Z" fill="#53749f" />
      <Paper d="M826 1058 L848 880 Q864 868 878 884 L850 1058Z" fill="#8a6f9b" />
      <path d="M768 884 Q756 846 776 842 Q790 842 788 856" fill="none" stroke="#d9b77c" strokeWidth={8} strokeLinecap="round" />
      <path d="M864 876 L868 846" stroke="#d9b77c" strokeWidth={8} strokeLinecap="round" />
    </Lift>
    <Lift h={8}><Paper d={round(960, 944, 164, 114, 20)} fill="#45685c" /><Paper d={rect(1020, 984, 44, 26)} fill="#c79648" /></Lift>
    {!noMug && <ShelfMug />}
    <Shelf y={1056} />
  </g>
);

export const Sign: React.FC = () => (
  <g>
    <path d="M100 -400 V170 M458 -400 V170" stroke="#1f2c4a" strokeWidth={6} />
    <Lift h={12}>
      <Paper d={round(48, 160, 462, 112, 10)} fill="#23406b" edge={0.3} />
      <path d={round(60, 172, 438, 88, 6)} fill="none" stroke="#e9c27c" strokeWidth={4} />
      <text x={279} y={234} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={49} fill="#fff0c4">LOST &amp; FOUND</text>
    </Lift>
  </g>
);

export const LAMP = {x: 676, y: 318};
export const Lamp: React.FC<{angle: number}> = ({angle}) => (
  <g transform={`translate(${LAMP.x} -300) rotate(${angle})`}>
    <path d="M0 0 V540" stroke="#1c2238" strokeWidth={8} />
    <Lift h={12}>
      <ellipse cx={0} cy={630} rx={36} ry={30} fill="#fff6d2" />
      <Paper d="M-30 536 L30 536 L40 562 Q112 580 124 630 L-124 630 Q-112 580 -40 562Z" fill="#dfa53a" />
      <Paper d={rect(-126, 624, 252, 12)} fill="#f7d987" />
    </Lift>
  </g>
);

/** Dark blue everywhere the lamp does not reach, then the glow itself. */
export const Light: React.FC<{angle: number}> = ({angle}) => {
  const dx = -angle * 9;
  return (
    <g>
      <defs>
        <radialGradient id="pool" gradientUnits="userSpaceOnUse" cx={545 + dx} cy={800} r={1020}>
          <stop offset="0" stopColor="#fffaf0" /><stop offset=".34" stopColor="#ffecc8" />
          <stop offset=".62" stopColor="#97a0cc" /><stop offset="1" stopColor="#3a4583" />
        </radialGradient>
        <radialGradient id="bulb" gradientUnits="userSpaceOnUse" cx={LAMP.x + dx} cy={LAMP.y + 20} r={430}>
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".75" /><stop offset=".3" stopColor="#ffc35c" stopOpacity=".26" /><stop offset="1" stopColor="#ffb648" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffdc93" stopOpacity=".34" /><stop offset="1" stopColor="#ffdc93" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1700} height={2500} fill="url(#pool)" style={{mixBlendMode: 'multiply'}} />
      <g style={{mixBlendMode: 'screen'}}>
        <path d={`M${LAMP.x - 120} 334 L${LAMP.x + 120} 334 L${LAMP.x + 330 + dx * 3} 1240 L${LAMP.x - 560 + dx * 3} 1240Z`} fill="url(#beam)" style={{filter: 'blur(16px)'}} />
        <circle cx={LAMP.x + dx} cy={LAMP.y + 20} r={430} fill="url(#bulb)" />
      </g>
    </g>
  );
};

/** Foreground counter for shots looking out into the lobby. */
export const CounterEdge: React.FC = () => (
  <g>
    <Lift h={-10}><Paper d="M-1600 1368 L3600 1368 L3600 1490 L-1600 1490Z" fill="#c68b56" /></Lift>
    <Lift h={12}><Paper d={rect(-1600, 1482, 5200, 34)} fill="#dba56b" edge={0.35} /></Lift>
    <Paper d={rect(-1600, 1512, 5200, 1200)} fill="#7a4a38" />
  </g>
);

export const Counter: React.FC = () => (
  <g>
    <Lift h={-10}><Paper d="M-300 1232 L1400 1228 L1400 1330 L-300 1330Z" fill="#c68b56" /></Lift>
    <path d="M-300 1262 L1400 1256 M-300 1292 L1400 1290" stroke="#a66f42" strokeWidth={3} opacity={0.6} />
    <Paper d={rect(-300, 1346, 1700, 900)} fill="#7a4a38" />
    {Array.from({length: 7}, (_, i) => (
      <Lift key={i} h={6}><Paper d={rect(-212 + i * 232, 1412, 204, 560, 2)} fill="#8b5742" /></Lift>
    ))}
    <Lift h={12}><Paper d={rect(-300, 1326, 1700, 36)} fill="#dba56b" edge={0.35} /></Lift>
    {/* bell */}
    <Lift h={7}>
      <Paper d={rect(858, 1282, 116, 15)} fill="#4a3540" />
      <Paper d="M868 1283 Q870 1232 916 1230 Q962 1232 964 1283Z" fill="#e2ad45" />
      <Paper d={oval(916, 1226, 11, 9)} fill="#c98c30" />
    </Lift>
    {/* claim ledger */}
    <Lift h={6}><Paper d="M10 1300 L38 1258 L146 1258 L136 1300Z" fill="#f0e4c8" /><Paper d="M4 1300 L138 1300 L138 1312 L4 1312Z" fill="#47608f" /></Lift>
  </g>
);
