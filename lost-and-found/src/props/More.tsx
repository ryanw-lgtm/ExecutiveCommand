import React from 'react';
import {clamp, ease, lerp, rand} from '../lib/motion.ts';
import {Lift, oval, Paper, rect, round} from '../lib/Paper.tsx';
import {Ring} from './Items.tsx';

/** Season props. Unless noted, bottom centre is 0,0 and they stand about 200 tall. */
const T: React.FC<{y: number; s: number; c: string; f?: string; children: React.ReactNode; ls?: number}> = ({y, s, c, f = 'Barlow Condensed', children, ls = 0}) => (
  <text y={y} textAnchor="middle" fontFamily={f} fontWeight={700} fontSize={s} letterSpacing={ls} fill={c}>{children}</text>
);

export const HearingAid = () => (
  <g><path d={oval(0, 0, 100, 13)} fill="#241a30" opacity={0.3} />
    <Lift h={8}><Paper d="M-52 -120 Q-46 -196 16 -196 Q76 -190 70 -112 Q66 -40 30 -10 Q4 4 -8 -16 Q-12 -34 10 -50 Q34 -78 28 -116 Q22 -150 2 -146 Q-12 -140 -14 -118 Q-18 -92 -36 -94 Q-54 -98 -52 -120Z" fill="#e9cfa8" edge={0.4} />
      <Paper d={oval(38, -140, 11, 11)} fill="#a8773b" /><path d="M-30 -112 Q-90 -110 -92 -52 Q-92 -22 -66 -20" stroke="#cfe3ee" strokeWidth={13} fill="none" strokeLinecap="round" /><Paper d={oval(-58, -20, 24, 19)} fill="#cfe3ee" /></Lift></g>
);
export const Badge: React.FC = () => (
  <Lift h={7}><Paper d={round(-128, -96, 256, 96, 16)} fill="#d9a23c" edge={0.4} /><Paper d={round(-118, -87, 236, 78, 12)} fill="#23406b" /><T y={-27} s={66} c="#fff0c4" ls={12}>JUNE</T><circle cx={-98} cy={-48} r={8} fill="#d9a23c" /><circle cx={98} cy={-48} r={8} fill="#d9a23c" /></Lift>
);
export const Umbrella: React.FC = () => (
  <Lift h={8}><Paper d="M-26 -360 Q0 -372 26 -360 L44 -104 L0 -20 L-44 -104Z" fill="#3e76b8" /><Paper d="M4 -364 L26 -360 L44 -104 L0 -20Z" fill="#315f97" /><path d="M0 -360 V-420 M0 -24 V0 M0 -420 Q0 -458 34 -456 Q60 -452 56 -424" stroke="#d9b77c" strokeWidth={14} fill="none" strokeLinecap="round" /><Paper d={rect(-40, -196, 80, 20)} fill="#ffcb45" /></Lift>
);
export const Leash: React.FC = () => (
  <g><path d={oval(0, -2, 150, 14)} fill="#241a30" opacity={0.3} /><Lift h={7}>
    {[[0, 118, 52], [6, 96, 40], [-4, 72, 28]].map(([x, rx, ry]) => <path key={rx} d={oval(x, -58, rx, ry)} stroke="#2f7fa0" strokeWidth={17} fill="none" />)}
    <path d="M110 -70 Q170 -80 176 -20" stroke="#2f7fa0" strokeWidth={17} fill="none" strokeLinecap="round" /><Paper d={round(158, -30, 34, 48, 14)} fill="#c8cede" /><Paper d={rect(-52, -128, 60, 26)} fill="#23607c" /></Lift></g>
);
export const Mug: React.FC<{t: number; steam?: number}> = ({t, steam = 0}) => (
  <g>
    {steam > 0 && [-34, 4, 40].map((x, i) => { const p = (t * 0.38 + i * 0.37) % 1; return <path key={x} d={`M${x} ${-200 - p * 150} q22 -28 0 -56 q-22 -28 0 -56`} stroke="#eef3ff" strokeWidth={15} strokeLinecap="round" fill="none" opacity={steam * 0.75 * Math.sin(p * Math.PI)} />; })}
    <Lift h={8}><path d="M74 -144 Q138 -146 134 -92 Q130 -44 68 -48" stroke="#ded5c2" strokeWidth={22} fill="none" /><Paper d="M-84 -180 L84 -180 L76 0 L-76 0Z" fill="#f4ecdb" edge={0.4} /><Paper d={oval(0, -180, 84, 17)} fill="#5e3a2b" /><T y={-54} s={112} c="#3f6b58" f="Alfa Slab One">W</T><path d="M30 -180 l-10 26 l12 12" stroke="#b9ac92" strokeWidth={4} fill="none" /></Lift>
  </g>
);
export const Poster: React.FC = () => (
  <Lift h={10} transform="rotate(-3)"><Paper d={rect(-150, -430, 300, 430, 4)} fill="#e4d8b8" edge={0.4} /><T y={-352} s={72} c="#9c3b32" f="Alfa Slab One">MISSING</T>
    <Paper d={rect(-88, -326, 176, 190)} fill="#8a9a90" /><g transform="translate(0 -160) scale(.4)"><Paper d="M-96 -270 Q-92 -322 0 -324 Q92 -322 96 -270 L96 -126 Q90 -30 0 -8 Q-90 -30 -96 -126Z" fill="#e6bfa0" /><path d={`${oval(-104, -196, 36, 62)} ${oval(104, -196, 36, 62)}`} fill="#e4e1da" /><circle cx={-42} cy={-172} r={12} fill="#33293a" /><circle cx={42} cy={-172} r={12} fill="#33293a" /><path d="M-74 -218 H-20 M20 -218 H74" stroke="#f1efe9" strokeWidth={22} /><path d="M-60 -78 Q0 -100 60 -78" stroke="#f1efe9" strokeWidth={26} fill="none" /></g>
    <T y={-76} s={62} c="#33293a">WALT</T><T y={-30} s={36} c="#5e5648">20 YEARS AGO</T></Lift>
);
/** Yellowed note from the sink. */
export const SinkNote: React.FC = () => (
  <Lift h={8} transform="rotate(3)"><Paper d={rect(-170, -230, 340, 230, 5)} fill="#efe0a4" edge={0.4} /><T y={-160} s={58} c="#2d3560" f="Kalam">WASH YOUR</T><T y={-98} s={64} c="#2d3560" f="Kalam">MUG.</T><T y={-34} s={48} c="#9c2b2b" f="Kalam">- WALT</T></Lift>
);
/** Centre is 0,0; radius 150. */
export const Watch: React.FC<{t: number; face?: boolean}> = ({t, face = true}) => (
  <Lift h={10}><path d="M0 -164 V-196" stroke="#b98a2c" strokeWidth={26} /><circle cy={-214} r={24} fill="none" stroke="#d9a83c" strokeWidth={12} /><Paper d={oval(0, 0, 166, 166)} fill="#d9a83c" edge={0.4} /><Paper d={oval(0, 0, 142, 142)} fill="#b98a2c" />
    {face && <g><Paper d={oval(0, 0, 132, 132)} fill="#f3e8cf" />{Array.from({length: 12}, (_, i) => <rect key={i} x={-4} y={-122} width={8} height={i % 3 ? 14 : 28} fill="#3a3550" transform={`rotate(${i * 30})`} />)}<path d="M0 12 V-62" stroke="#3a3550" strokeWidth={13} strokeLinecap="round" transform="rotate(30)" /><path d="M0 16 V-96" stroke="#3a3550" strokeWidth={9} strokeLinecap="round" transform="rotate(-24)" /><path d="M0 26 V-108" stroke="#c33d3a" strokeWidth={4} transform={`rotate(${Math.floor(t * 2) * 6 + ease(((t * 2) % 1) * 5) * 6})`} /><circle r={9} fill="#c33d3a" /></g>}
  </Lift>
);
/** Hangs from 0,0. */
export const Keys: React.FC<{swing?: number}> = ({swing = 0}) => (
  <Lift h={7}><circle cy={34} r={34} fill="none" stroke="#c8cede" strokeWidth={9} />
    {[[-22, '#d9a83c', 0], [6, '#c8cede', 1], [28, '#b98a2c', 2]].map(([r, f, i]) => <g key={i} transform={`translate(0 62) rotate(${Number(r) + swing * (1 + Number(i) * 0.2)})`}><Paper d={`${oval(0, 30, 27, 27)} M-9 52 L9 52 L9 158 L26 158 L26 140 L9 140 L9 126 L22 126 L22 110 L9 110Z`} fill={String(f)} /><circle cy={24} r={8} fill="#2a2036" /></g>)}
    <g transform={`translate(-26 50) rotate(${44 + swing * 0.6})`}><Paper d={round(-26, 6, 52, 84, 8)} fill="#3f6b58" /><T y={62} s={30} c="#fff0c4">L&amp;F</T></g></Lift>
);
export const Glove: React.FC = () => (
  <g><path d={oval(0, 0, 110, 13)} fill="#241a30" opacity={0.3} /><Lift h={8}><Paper d="M-70 -20 L-74 -120 Q-76 -148 -56 -148 Q-40 -148 -38 -122 L-36 -190 Q-34 -212 -16 -212 Q0 -212 0 -190 L2 -204 Q4 -224 22 -222 Q38 -220 38 -200 L38 -182 Q42 -200 58 -196 Q74 -192 72 -170 L66 -20Z" fill="#3e8f93" /><Paper d={rect(-76, -44, 148, 44)} fill="#8c5526" /></Lift></g>
);
export const Hat: React.FC = () => (
  <Lift h={8}><Paper d="M-90 -20 Q-94 -116 0 -122 Q94 -116 90 -20Z" fill="#a34a34" /><Paper d="M-136 -14 Q0 -52 136 -14 Q126 8 0 -6 Q-126 8 -136 -14Z" fill="#b8573f" /></Lift>
);
export const Pen: React.FC = () => (
  <Lift h={6}><Paper d={round(-13, -230, 26, 180, 9)} fill="#23406b" /><Paper d={rect(-13, -78, 26, 14)} fill="#d9a23c" /><Paper d="M-12 -52 L12 -52 L0 0Z" fill="#e2ad45" /><path d="M0 -26 V-4" stroke="#33293a" strokeWidth={3} /></Lift>
);
export const Clipboard: React.FC<{pages?: number}> = ({pages = 1}) => (
  <Lift h={9}><Paper d={round(-130, -330, 260, 330, 12)} fill="#8a5a3c" />
    {Array.from({length: Math.min(pages, 6)}, (_, i) => <Paper key={i} d={rect(-112 + i * 3, -296 - i * 5, 224, 278, 1)} fill={i % 2 ? '#e9e4d6' : '#fbf6e8'} />)}
    <path d="M-84 -238 H84 M-84 -204 H60 M-84 -170 H84 M-84 -136 H40" stroke="#a5a294" strokeWidth={9} /><path d="M-84 -62 H84" stroke="#33293a" strokeWidth={5} /><T y={-66} s={52} c="#9c2b2b">X</T><Paper d={round(-54, -350, 108, 44, 10)} fill="#c8cede" /></Lift>
);
export const Cup: React.FC = () => <Lift h={6}><Paper d="M-44 -130 L44 -130 L34 0 L-34 0Z" fill="#f4ecdb" /><Paper d="M-41 -92 L41 -92 L37 -38 L-37 -38Z" fill="#b9784a" /><Paper d={rect(-48, -142, 96, 16)} fill="#5e3a2b" /></Lift>;
export const Ticket: React.FC = () => (
  <Lift h={6}><Paper d="M-120 -56 L118 -58 L118 -20 Q100 0 118 20 L118 56 L-120 58 L-120 20 Q-102 0 -120 -20Z" fill="#7fb4d8" edge={0.4} /><T y={-6} s={46} c="#18213f">PINE PASS</T><T y={42} s={40} c="#9c2b2b" f="Kalam">1:15 AM</T><path d="M66 -54 V54" stroke="#18213f" strokeWidth={3} strokeDasharray="6 7" opacity={0.6} /></Lift>
);
/** A storm of tickets landing on the counter. 0,0 is the middle of the pile. */
export const TICKET_FALL = (i: number, over: number) => (i === 0 ? 0 : 1.1 + (i / 31) ** 0.7 * over);
export const Tickets: React.FC<{u: number; over: number}> = ({u, over}) => (
  <g>{Array.from({length: 31}, (_, i) => {
    const v = u - TICKET_FALL(i, over);
    if (v < -0.16) return null;
    const p = clamp((v + 0.16) / 0.16);
    const spread = i === 0 ? 0 : 1;
    return <g key={i} transform={`translate(${(rand(i + 2) - 0.5) * 640 * spread} ${(rand(i + 40) - 0.5) * 210 * spread - (1 - p * p) * 1100}) rotate(${(rand(i + 80) - 0.5) * 100 * spread - 4})`}><Ticket /></g>;
  })}</g>
);

/** Wall switch. down: 0 up, 1 thrown. Centre is 0,0. */
export const Lever: React.FC<{down: number}> = ({down}) => (
  <g><Lift h={14}><Paper d={round(-190, -330, 380, 640, 22)} fill="#7d8aa3" edge={0.4} /><Paper d={round(-160, -300, 320, 110, 10)} fill="#d9a23c" /><T y={-222} s={84} c="#23202c" ls={8}>LIGHTS</T></Lift>
    <Paper d={round(-34, -140, 68, 380, 30)} fill="#2c3148" /><T y={-150} s={0} c="#fff">.</T>
    <Lift h={16} transform={`translate(0 ${lerp(-80, 180, down)})`}><Paper d={round(-120, -36, 240, 72, 30)} fill="#c33d3a" edge={0.4} /></Lift></g>
);
/** Door bolt. shut: 0 to 1. Centre is 0,0. */
export const Bolt: React.FC<{shut: number}> = ({shut}) => (
  <g><Lift h={12}><Paper d={round(-250, -90, 330, 180, 14)} fill="#c98c30" edge={0.4} /><Paper d={round(180, -100, 90, 200, 12)} fill="#c98c30" edge={0.4} /></Lift>
    <Lift h={10} transform={`translate(${shut * 130} 0)`}><Paper d={round(-220, -34, 350, 68, 26)} fill="#d5dcea" edge={0.4} /><Paper d={round(-90, -84, 50, 110, 20)} fill="#aeb7ca" /></Lift></g>
);
const ARMS: Record<string, [string, string, string]> = {dell: ['#d19a74', '#d19a74', '#e9dcc0'], june: ['#b97a55', '#34527e', '#d9a23c'], graycoat: ['#c9cdd6', '#7b8196', '#6a7085'], walt: ['#e6bfa0', '#8b6a45', '#6b4f32']};
/** A forearm reaching in from the right. The palm is at 0,0. grip curls the fingers. */
export const Hand: React.FC<{who: string; grip?: number; children?: React.ReactNode}> = ({who, grip = 0, children}) => {
  const [skin, sleeve, cuff] = ARMS[who];
  return (
    <Lift h={14}><Paper d="M60 -62 L760 -120 L760 150 L60 66Z" fill={sleeve} /><Paper d={who === 'dell' ? 'M330 -92 L420 -100 L424 112 L334 100Z' : 'M96 -76 L170 -84 L174 88 L100 80Z'} fill={cuff} />
      {children}
      <Paper d="M-70 -62 Q0 -92 100 -64 L110 66 Q10 92 -64 62 Q-96 0 -70 -62Z" fill={skin} />
      {[-46, -14, 18, 48].map((y, i) => <Paper key={y} d={round(lerp(-206 + Math.abs(i - 1.2) * 18, -118, grip), y - 17, lerp(150, 78, grip), 33, 16)} fill={skin} />)}
      <Paper d="M-10 58 Q-70 112 -112 92 Q-126 70 -84 54 L10 24Z" fill={skin} /></Lift>
  );
};
export const Vest: React.FC = () => <Lift h={7}><Paper d="M-92 -8 L-190 26 L-206 170 L-200 500 L-3 500 L-3 212Z" fill="#3f6b58" /><Paper d="M92 -8 L190 26 L206 170 L200 500 L-3 500 L-3 212Z" fill="#305445" /><path d="M-92 -8 L-3 212 L-22 214 L-110 1Z M92 -8 L-3 212 L18 214 L110 1Z" fill="#dba53f" /></Lift>;

export const GoldBand: React.FC = () => <Ring u={9} />;
