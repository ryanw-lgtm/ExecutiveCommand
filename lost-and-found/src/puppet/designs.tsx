import React from 'react';
import {Lift, oval, Paper, rect} from '../lib/Paper.tsx';
import {makeMore} from './more.tsx';
import {ArmColors, EyeSpec} from './parts.tsx';

export type Design = {
  face: string; skin: string; skinDark: string;
  eye: EyeSpec; brow: {y: number; w: number; h: number; fill: string};
  nose: React.ReactNode; mouth: {y: number; scale: number; lip?: string};
  /** Behind the head, on the skin under the features, and over everything. */
  back?: React.ReactNode; under?: React.ReactNode; front?: React.ReactNode;
  torso: React.ReactNode; arm: ArmColors;
  legs: {pants: string; boots: 'red' | string};
};

const coat = (main: string, dark: string, w = 1): React.ReactNode => (
  <Lift h={12}>
    <Paper d={`M-58 -10 Q${-140 * w} 6 ${-196 * w} 44 Q${-222 * w} 74 ${-216 * w} 140 L${-212 * w} 500 Q0 524 ${212 * w} 500 L${216 * w} 140 Q${222 * w} 74 ${196 * w} 44 Q${140 * w} 6 58 -10Z`} fill={main} />
    <Paper d={`M4 30 L${212 * w * 0.98} 60 L${212 * w} 500 Q106 518 8 516Z`} fill={dark} edge={0.08} />
    <path d="M2 40 V514" stroke="#0d1230" strokeOpacity={0.3} strokeWidth={4} />
  </Lift>
);

const smallNose = (fill: string) => <Lift h={3}><Paper d="M-9 -128 Q0 -136 10 -128 Q20 -106 8 -100 Q-4 -96 -13 -103 Q-18 -112 -9 -128Z" fill={fill} /></Lift>;
const star = (x: number, y: number, r: number) =>
  `M${Array.from({length: 10}, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
  }).join(' L')}Z`;
export {star};

const girl: Design = {
  face: 'M-106 -200 Q-106 -276 0 -278 Q106 -276 106 -200 L104 -110 Q98 -26 40 -8 Q0 4 -40 -8 Q-98 -26 -104 -110Z',
  skin: '#e8b48e', skinDark: '#cf9270',
  eye: {x: 47, y: -138, rx: 32, ry: 35, iris: 19, white: '#fbf4e6', dark: '#3a2c3a', lid: '#cf9270', lash: '#5a3a34'},
  brow: {y: -194, w: 27, h: 5, fill: '#7d4c36'},
  nose: <g transform="translate(0 12)">{smallNose('#d99a78')}</g>, mouth: {y: -52, scale: 0.82},
  under: <g fill="#e58f7a" opacity={0.55}><circle cx={-74} cy={-86} r={21} /><circle cx={74} cy={-86} r={21} /></g>,
  back: (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <Lift h={5}>
            <Paper d="M88 -150 Q146 -120 134 -66 L98 -60Z" fill="#7d4c36" />
            <Paper d={oval(122, -38, 24, 32)} fill="#8a563d" /><Paper d={oval(128, 10, 22, 30)} fill="#7d4c36" /><Paper d={oval(130, 54, 18, 26)} fill="#8a563d" />
            <Paper d={rect(114, 70, 32, 12)} fill="#59b3a6" />
          </Lift>
        </g>
      ))}
    </g>
  ),
  front: (
    <Lift h={7}>
      <Paper d="M-108 -196 Q-70 -232 -20 -226 Q50 -236 108 -196 L104 -230 L-104 -230Z" fill="#7d4c36" />
      <Paper d="M-116 -214 Q-122 -340 0 -346 Q122 -340 116 -214Z" fill="#e3a93c" />
      <path d="M-62 -230 Q-66 -310 -22 -342 M62 -230 Q66 -310 22 -342 M0 -230 V-344" stroke="#c18a28" strokeWidth={7} fill="none" />
      <Paper d="M-124 -246 Q0 -270 124 -246 L122 -198 Q0 -222 -122 -198Z" fill="#f2c667" />
      <Lift h={4}><Paper d={oval(0, -362, 35, 33)} fill="#f8ecd2" /></Lift>
    </Lift>
  ),
  torso: (
    <g>
      {coat('#8e7cc3', '#7a68b0', 0.88)}
      <Lift h={7}><Paper d="M-92 -26 Q0 20 92 -26 L104 16 Q0 66 -104 16Z" fill="#59b3a6" /><Paper d="M52 20 L98 14 L112 150 L60 156Z" fill="#4b9e92" /></Lift>
    </g>
  ),
  arm: {skin: '#e8b48e', skinDark: '#8e7cc3', sleeve: '#8e7cc3', cuff: '#f8ecd2', mitten: '#59b3a6', long: true},
  legs: {pants: '#475a8c', boots: 'red'},
};

const mom: Design = {
  face: 'M-98 -272 Q-94 -322 0 -324 Q94 -322 98 -272 L98 -130 Q92 -56 44 -18 Q0 6 -44 -18 Q-92 -56 -98 -130Z',
  skin: '#e3ac86', skinDark: '#c98b69',
  eye: {x: 45, y: -178, rx: 31, ry: 27, iris: 14.5, white: '#fbf4e6', dark: '#2f3b3a', lid: '#c98b69', lash: '#4a2b28'},
  brow: {y: -224, w: 33, h: 7, fill: '#8a4a32'},
  nose: <Lift h={4}><Paper d="M-7 -176 Q0 -184 8 -176 L16 -136 Q24 -114 6 -110 Q-14 -110 -16 -124Z" fill="#d3956f" /></Lift>,
  mouth: {y: -66, scale: 0.86, lip: '#8d3b45'},
  under: <g fill="#e08a74" opacity={0.4}><circle cx={-66} cy={-112} r={19} /><circle cx={66} cy={-112} r={19} /></g>,
  back: <Lift h={8}><Paper d="M-116 -230 Q-140 -380 0 -384 Q142 -380 118 -226 Q150 -90 124 30 Q62 62 0 40 Q-62 62 -126 28 Q-148 -90 -116 -230Z" fill="#8a4a32" /></Lift>,
  front: (
    <g>
      <Lift h={6}><Paper d="M-110 -166 Q-136 -366 4 -372 Q136 -366 110 -160 Q104 -250 58 -294 Q-4 -262 -66 -262 Q-96 -232 -110 -166Z" fill="#a05a3b" /></Lift>
      <circle cx={-101} cy={-116} r={9} fill="#f1c863" /><circle cx={101} cy={-116} r={9} fill="#f1c863" />
    </g>
  ),
  torso: (
    <g>
      {coat('#2f7d86', '#27696f', 0.94)}
      <Lift h={8}><Paper d="M-84 -34 Q0 22 84 -34 L112 14 Q0 82 -112 14Z" fill="#f3e6cd" /><path d="M-90 -6 Q0 46 90 -6" stroke="#d8c39c" strokeWidth={6} fill="none" /></Lift>
    </g>
  ),
  arm: {skin: '#e3ac86', skinDark: '#2f7d86', sleeve: '#2f7d86', cuff: '#f3e6cd', long: true},
  legs: {pants: '#3b3550', boots: '#6a4636'},
};

const glasses = (y: number, fill: string, r = 41) => (
  <g fill="none" stroke={fill} strokeWidth={8}>
    <circle cx={-48} cy={y} r={r} /><circle cx={48} cy={y} r={r} /><path d={`M-9 ${y - 4} Q0 ${y - 12} 9 ${y - 4}`} />
  </g>
);

/** Older woman, big handbag. */
const vera: Design = {
  face: 'M-100 -262 Q-96 -310 0 -312 Q96 -310 100 -262 L102 -120 Q98 -50 48 -18 Q0 2 -48 -18 Q-98 -50 -102 -120Z',
  skin: '#8d5a42', skinDark: '#724533',
  eye: {x: 48, y: -170, rx: 30, ry: 25, iris: 13.5, white: '#f6eddc', dark: '#241c22', lid: '#724533', bag: '#724533'},
  brow: {y: -218, w: 30, h: 6, fill: '#c9c4cc'},
  nose: <Lift h={4}><Paper d="M-8 -166 Q0 -174 9 -166 L22 -126 Q24 -104 0 -104 Q-24 -104 -20 -124Z" fill="#7d4e39" /></Lift>,
  mouth: {y: -62, scale: 0.8, lip: '#5c2430'},
  back: <Lift h={8}><Paper d={oval(0, -376, 60, 52)} fill="#c9c4cc" /><Paper d="M-120 -200 Q-136 -360 0 -364 Q136 -360 120 -200 L96 -130 L-96 -130Z" fill="#b5afba" /></Lift>,
  front: <g><Lift h={5}><Paper d="M-108 -190 Q-126 -346 0 -350 Q126 -346 108 -190 Q92 -278 0 -284 Q-92 -278 -108 -190Z" fill="#d6d1d8" /></Lift>{glasses(-170, '#e2ad45')}</g>,
  torso: <g>{coat('#7d4d84', '#6b3f72')}<Lift h={6}><Paper d="M-58 -26 L-112 26 L-20 120 L0 40 L20 120 L112 26 L58 -26 Q0 20 -58 -26Z" fill="#dcb6cf" /></Lift></g>,
  arm: {skin: '#8d5a42', skinDark: '#7d4d84', sleeve: '#7d4d84', cuff: '#5d3564', long: true},
  legs: {pants: '#4a4460', boots: '#33293a'},
};

/** Big man, duffel. */
const hank: Design = {
  face: 'M-116 -262 Q-112 -326 0 -328 Q112 -326 116 -262 L118 -120 Q112 -40 54 -14 Q0 6 -54 -14 Q-112 -40 -118 -120Z',
  skin: '#e2a283', skinDark: '#c78163',
  eye: {x: 50, y: -186, rx: 29, ry: 24, iris: 13.5, white: '#f6eddc', dark: '#2c3a4c', lid: '#c78163', bag: '#c78163'},
  brow: {y: -230, w: 38, h: 12, fill: '#a5532c'},
  nose: <Lift h={5}><Paper d="M-12 -180 Q0 -190 12 -180 L28 -136 Q30 -108 0 -106 Q-30 -108 -26 -136Z" fill="#d88f70" /></Lift>,
  mouth: {y: -66, scale: 0.8},
  under: <Paper d="M-118 -150 Q-86 -104 -40 -108 Q0 -120 40 -108 Q86 -104 118 -150 L122 -90 Q116 46 0 62 Q-116 46 -122 -90Z" fill="#b9602f" grain={1} />,
  front: <Lift h={7}><Paper d="M-124 -234 Q-128 -372 0 -378 Q128 -372 124 -234Z" fill="#4c7a5a" /><Paper d="M-132 -270 Q0 -296 132 -270 L130 -218 Q0 -244 -130 -218Z" fill="#5f9470" /></Lift>,
  torso: <g>{coat('#c8843f', '#b27132', 1.12)}<Lift h={6}><Paper d="M-110 -22 Q0 34 110 -22 L130 30 Q0 96 -130 30Z" fill="#8c5526" /></Lift></g>,
  arm: {skin: '#e2a283', skinDark: '#c8843f', sleeve: '#c8843f', cuff: '#8c5526', long: true},
  legs: {pants: '#465069', boots: '#5b4130'},
};

/** Young man, newspaper. */
const theo: Design = {
  face: 'M-92 -270 Q-88 -322 0 -324 Q88 -322 92 -270 L92 -120 Q84 -50 36 -14 Q0 6 -36 -14 Q-84 -50 -92 -120Z',
  skin: '#d9ab7c', skinDark: '#bd8a5d',
  eye: {x: 46, y: -180, rx: 29, ry: 27, iris: 14, white: '#f8f0e0', dark: '#221d26', lid: '#bd8a5d'},
  brow: {y: -232, w: 32, h: 8, fill: '#241f2b'},
  nose: <Lift h={4}><Paper d="M-7 -180 Q0 -188 8 -180 L20 -130 Q20 -112 2 -112 Q-14 -112 -14 -126Z" fill="#c9976a" /></Lift>,
  mouth: {y: -64, scale: 0.8},
  back: <Lift h={7}><Paper d="M-112 -200 Q-134 -386 0 -390 Q134 -386 112 -200 L92 -150 L-92 -150Z" fill="#241f2b" /></Lift>,
  front: (
    <g>
      <Lift h={5}><Paper d={`${oval(-74, -318, 42, 40)} ${oval(-22, -346, 48, 44)} ${oval(38, -344, 48, 44)} ${oval(82, -308, 38, 42)} ${oval(8, -314, 44, 30)}`} fill="#322b3b" edge={0} /></Lift>
      {glasses(-180, '#2b3050', 40)}
    </g>
  ),
  torso: <g>{coat('#3a4a7c', '#303e6b', 0.94)}<Lift h={6}><Paper d="M-54 -28 L-124 24 L-24 170 L0 60 L24 170 L124 24 L54 -28 Q0 20 -54 -28Z" fill="#4c5e97" /></Lift></g>,
  arm: {skin: '#d9ab7c', skinDark: '#3a4a7c', sleeve: '#3a4a7c', cuff: '#4c5e97', long: true},
  legs: {pants: '#5a5566', boots: '#2d2833'},
};

export const designs: Record<string, Design> = {girl, mom, vera, hank, theo, ...makeMore(coat, glasses)};
