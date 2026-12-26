import React from 'react';
import {Lift, oval, Paper, rect} from '../lib/Paper.tsx';
import type {Design} from './designs.tsx';

/** The rest of the season's cast. */
export const makeMore = (coat: (main: string, dark: string, w?: number) => React.ReactNode, glasses: (y: number, fill: string, r?: number) => React.ReactNode): Record<string, Design> => {
  const nose = (fill: string, w = 1) => <Lift h={4}><Paper d={`M${-8 * w} -174 Q0 -184 ${9 * w} -174 L${20 * w} -130 Q${22 * w} -108 0 -108 Q${-20 * w} -108 ${-18 * w} -126Z`} fill={fill} /></Lift>;
  const longFace = 'M-96 -270 Q-92 -322 0 -324 Q92 -322 96 -270 L96 -126 Q90 -52 42 -16 Q0 6 -42 -16 Q-90 -52 -96 -126Z';
  const collar = (fill: string) => <Lift h={6}><Paper d="M-58 -26 L-116 26 L-22 128 L0 44 L22 128 L116 26 L58 -26 Q0 20 -58 -26Z" fill={fill} /></Lift>;

  const june: Design = {
    face: longFace, skin: '#b97a55', skinDark: '#9a6040',
    eye: {x: 46, y: -178, rx: 31, ry: 28, iris: 15, white: '#fbf4e6', dark: '#2a1d1f', lid: '#9a6040', lash: '#2b2130'},
    brow: {y: -228, w: 34, h: 8, fill: '#2b2130'}, nose: nose('#a86b48'), mouth: {y: -64, scale: 0.94, lip: '#7d2f38'},
    under: <g fill="#d9705c" opacity={0.35}><circle cx={-66} cy={-112} r={20} /><circle cx={66} cy={-112} r={20} /></g>,
    back: <Lift h={8}><Paper edge={0} d={`${oval(-112, -200, 52, 60)} ${oval(112, -200, 52, 60)} ${oval(-126, -120, 48, 56)} ${oval(126, -120, 48, 56)} ${oval(-104, -44, 44, 46)} ${oval(104, -44, 44, 46)} ${oval(0, -270, 118, 96)}`} fill="#2f2436" /></Lift>,
    front: (
      <g>
        <Paper edge={0} d={`${oval(-84, -262, 38, 34)} ${oval(-40, -280, 38, 30)} ${oval(44, -278, 40, 30)} ${oval(86, -260, 36, 34)}`} fill="#3b2d44" />
        <Lift h={7}>
          <Paper d="M-118 -278 Q-130 -386 0 -392 Q130 -386 118 -278 Q0 -306 -118 -278Z" fill="#2c4468" />
          <Paper d="M-120 -290 Q0 -324 120 -290 L118 -262 Q0 -296 -118 -262Z" fill="#d9a23c" />
          <Paper d="M-92 -274 Q0 -306 92 -274 Q70 -240 0 -246 Q-70 -240 -92 -274Z" fill="#1d2f4c" />
        </Lift>
      </g>
    ),
    torso: <g>{coat('#34527e', '#2a4469', 0.92)}<Lift h={7}><Paper d="M-90 -28 Q0 22 90 -28 L106 16 Q0 74 -106 16Z" fill="#d9a23c" /></Lift></g>,
    arm: {skin: '#b97a55', skinDark: '#34527e', sleeve: '#34527e', cuff: '#d9a23c', long: true}, legs: {pants: '#2b3148', boots: '#33293a'},
  };

  const walt: Design = {
    face: longFace, skin: '#e6bfa0', skinDark: '#c99d80',
    eye: {x: 45, y: -172, rx: 27, ry: 23, iris: 12.5, white: '#fbf4e6', dark: '#3c5570', lid: '#c99d80', bag: '#cfa286'},
    brow: {y: -218, w: 38, h: 13, fill: '#f1efe9'}, nose: nose('#dba688', 1.25), mouth: {y: -58, scale: 0.78},
    under: <path d="M-70 -262 Q0 -276 70 -262 M-60 -244 Q0 -256 60 -244" stroke="#c99d80" strokeWidth={5} fill="none" strokeLinecap="round" />,
    back: <Lift h={8}><Paper edge={0} d={`${oval(-104, -196, 36, 62)} ${oval(104, -196, 36, 62)}`} fill="#e4e1da" /></Lift>,
    front: <g><Paper d="M-74 -82 Q-34 -104 0 -92 Q34 -104 74 -82 Q40 -62 0 -72 Q-40 -62 -74 -82Z" fill="#f1efe9" /></g>,
    torso: <g>{coat('#8b6a45', '#775938', 0.88)}<Lift h={6}><Paper d="M-60 -26 L-100 20 L0 260 L100 20 L60 -26 Q0 20 -60 -26Z" fill="#ece2cb" /><Paper d="M-16 30 L16 30 L22 170 L0 200 L-22 170Z" fill="#3f6b58" /></Lift></g>,
    arm: {skin: '#e6bfa0', skinDark: '#8b6a45', sleeve: '#8b6a45', cuff: '#6b4f32', long: true}, legs: {pants: '#4b4a5a', boots: '#3d2c33'},
  };

  const graycoat: Design = {
    face: 'M-88 -282 Q-84 -330 0 -332 Q84 -330 88 -282 L84 -120 Q74 -44 32 -8 Q0 8 -32 -8 Q-74 -44 -84 -120Z', skin: '#c9cdd6', skinDark: '#a4a9b8',
    eye: {x: 42, y: -186, rx: 26, ry: 20, iris: 9, white: '#eef1f6', dark: '#1c2233', lid: '#a4a9b8', bag: '#9ba1b3'},
    brow: {y: -222, w: 32, h: 5, fill: '#6a7084'}, nose: nose('#b6bbc8', 0.9), mouth: {y: -62, scale: 0.72, lip: '#4d5265'},
    under: <path d="M-66 -128 Q-58 -92 -40 -72 M66 -128 Q58 -92 40 -72" stroke="#a4a9b8" strokeWidth={7} fill="none" strokeLinecap="round" />,
    back: <Paper d="M-96 -170 Q-104 -300 0 -310 Q104 -300 96 -170Z" fill="#7d8396" />,
    front: <Lift h={9}><Paper d="M-92 -262 L-80 -386 Q0 -420 80 -386 L92 -262Z" fill="#6d7387" /><Paper d="M-94 -290 L94 -290 L95 -258 L-95 -258Z" fill="#3e4458" /><Paper d="M-164 -262 Q0 -300 164 -262 Q150 -236 0 -250 Q-150 -236 -164 -262Z" fill="#7b8196" /></Lift>,
    torso: <g>{coat('#7b8196', '#6a7085', 0.98)}<Lift h={8}><Paper d="M-70 -60 L-128 30 L-30 150 L0 40 L30 150 L128 30 L70 -60 Q0 20 -70 -60Z" fill="#8d93a8" /></Lift>{[190, 280, 370].map((y) => <circle key={y} cx={-24} cy={y} r={10} fill="#3e4458" />)}</g>,
    arm: {skin: '#c9cdd6', skinDark: '#7b8196', sleeve: '#7b8196', cuff: '#6a7085', long: true}, legs: {pants: '#4d5265', boots: '#2d3142'},
  };

  const otisHat = <Lift h={8}><Paper d="M-100 -268 Q-104 -372 0 -380 Q104 -372 100 -268Z" fill="#a34a34" /><Paper d="M-150 -262 Q0 -304 150 -262 Q140 -238 0 -254 Q-140 -238 -150 -262Z" fill="#b8573f" /><Paper d="M-100 -292 Q0 -316 100 -292 L100 -268 Q0 -290 -100 -268Z" fill="#5e2f28" /></Lift>;
  const otisBase: Design = {
    face: longFace, skin: '#dea888', skinDark: '#c08a6c',
    eye: {x: 45, y: -174, rx: 27, ry: 24, iris: 12.5, white: '#fbf4e6', dark: '#33404a', lid: '#c08a6c', bag: '#c58e72'},
    brow: {y: -220, w: 36, h: 11, fill: '#dcd8d2'}, nose: nose('#d08c70', 1.35), mouth: {y: -58, scale: 0.86},
    under: <g fill="#e07f68" opacity={0.45}><circle cx={-64} cy={-112} r={20} /><circle cx={64} cy={-112} r={20} /></g>,
    back: <Lift h={8}><Paper edge={0} d={`${oval(-102, -200, 32, 50)} ${oval(102, -200, 32, 50)} ${oval(0, -322, 40, 16)}`} fill="#dcd8d2" /></Lift>,
    torso: <g>{coat('#4f7a62', '#436a55', 1.0)}{[150, 260, 370].map((y) => <path key={y} d={`M-206 ${y} H206`} stroke="#2f5243" strokeWidth={14} opacity={0.6} />)}<path d="M-120 40 V500 M120 40 V500" stroke="#2f5243" strokeWidth={14} opacity={0.6} />{collar('#e2c48f')}</g>,
    arm: {skin: '#dea888', skinDark: '#4f7a62', sleeve: '#4f7a62', cuff: '#2f5243', long: true}, legs: {pants: '#5a4a45', boots: '#3d2c33'},
  };

  const cal: Design = {
    face: longFace, skin: '#edb994', skinDark: '#d19872',
    eye: {x: 46, y: -178, rx: 29, ry: 27, iris: 14, white: '#fbf4e6', dark: '#35536b', lid: '#d19872'},
    brow: {y: -228, w: 34, h: 9, fill: '#c08a3e'}, nose: nose('#dd9f7c'), mouth: {y: -62, scale: 0.98},
    under: <Paper grain={1} d="M-98 -140 Q-74 -100 -40 -102 Q0 -112 40 -102 Q74 -100 98 -140 L98 -104 Q92 6 0 22 Q-92 6 -98 -104Z" fill="#cf9a4c" />,
    back: <Lift h={7}><Paper d="M-112 -180 Q-126 -350 0 -354 Q126 -350 112 -180Z" fill="#c08a3e" /></Lift>,
    front: <Lift h={7}><Paper d="M-108 -238 Q-116 -378 0 -384 Q116 -378 108 -238Z" fill="#d9603a" /><Paper d="M-116 -266 Q0 -290 116 -266 L114 -220 Q0 -244 -114 -220Z" fill="#ee7a4e" /></Lift>,
    torso: <g>{coat('#e0b13f', '#cc9d30', 1.0)}{[140, 230, 320, 410].map((y) => <path key={y} d={`M-206 ${y} Q0 ${y + 14} 206 ${y}`} stroke="#a87f22" strokeWidth={6} fill="none" opacity={0.7} />)}{collar('#d9603a')}</g>,
    arm: {skin: '#edb994', skinDark: '#e0b13f', sleeve: '#e0b13f', cuff: '#a87f22', long: true}, legs: {pants: '#4e6076', boots: '#6a4636'},
  };

  const nora: Design = {
    face: longFace, skin: '#ecc09c', skinDark: '#d09f79',
    eye: {x: 46, y: -174, rx: 31, ry: 29, iris: 15.5, white: '#fbf4e6', dark: '#241d28', lid: '#d09f79', lash: '#241d28'},
    brow: {y: -224, w: 31, h: 6, fill: '#241d28'}, nose: nose('#dca681', 0.8), mouth: {y: -62, scale: 0.82, lip: '#a23b4b'},
    under: <g fill="#e78c7c" opacity={0.45}><circle cx={-66} cy={-110} r={20} /><circle cx={66} cy={-110} r={20} /></g>,
    back: <Lift h={8}><Paper d="M-122 -190 Q-138 -372 0 -374 Q138 -372 122 -190 L130 -20 Q104 -4 78 -14 L-78 -14 Q-104 -4 -130 -20Z" fill="#241d28" /></Lift>,
    front: <g><Paper d="M-104 -220 Q-96 -300 0 -302 Q96 -300 104 -220 Q60 -252 0 -250 Q-60 -252 -104 -220Z" fill="#322938" /><Lift h={8}><Paper d="M-124 -276 Q-150 -372 10 -392 Q170 -386 128 -276 Q0 -306 -124 -276Z" fill="#c74d6b" /><path d="M10 -390 L18 -414" stroke="#9d3552" strokeWidth={10} strokeLinecap="round" /></Lift></g>,
    torso: <g>{coat('#d9cdb4', '#c8baa0', 0.9)}<Lift h={8}><Paper d="M-88 -30 Q0 24 88 -30 L108 18 Q0 80 -108 18Z" fill="#c74d6b" /></Lift></g>,
    arm: {skin: '#ecc09c', skinDark: '#d9cdb4', sleeve: '#d9cdb4', cuff: '#c74d6b', long: true}, legs: {pants: '#3b4a6b', boots: '#5e3a30'},
  };
  return {june, walt, graycoat, otis: otisBase, otishat: {...otisBase, front: otisHat}, cal, nora};
};
