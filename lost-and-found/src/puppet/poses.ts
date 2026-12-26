import {Expression, Pose} from './types.ts';

type Parts = {body?: Partial<Pose['body']>; head?: Partial<Pose['head']>; handL?: Partial<Pose['handL']>; handR?: Partial<Pose['handR']>; point?: number};
const from = (base: Pose, p: Parts): Pose => ({
  body: {...base.body, ...p.body}, head: {...base.head, ...p.head},
  handL: {...base.handL, ...p.handL}, handR: {...base.handR, ...p.handR}, point: p.point ?? base.point,
});

const still = {x: 0, y: 0, rot: 0};
/** Standing, arms down. Works for anyone. */
const rest: Pose = {body: still, head: still, handL: {x: -222, y: 436, rot: -78}, handR: {x: 222, y: 436, rot: 78}, point: 0};
/** Hands on the counter, as Dell stands. */
const counterRest = from(rest, {head: {rot: -2}, handL: {x: -262, y: 408, rot: 8}, handR: {x: 262, y: 408, rot: -8}});

export const poses: Record<string, Pose> = {
  rest,
  tiltL: from(rest, {head: {x: -5, rot: -7}, body: {rot: -1}}),
  tiltR: from(rest, {head: {x: 5, rot: 7}, body: {rot: 1}}),
  lookUp: from(rest, {head: {x: -3, y: -8, rot: 8}}),
  cheer: from(rest, {body: {y: -26}, head: {y: -8, rot: 4}, handL: {x: -250, y: -40, rot: 60}, handR: {x: 250, y: -40, rot: -60}}),
  present: from(rest, {head: {x: 4, rot: 3}, handR: {x: 225, y: 330, rot: 30}}),
  point: from(rest, {head: {x: 5, rot: 6}, body: {rot: 1}, handR: {x: 312, y: -150, rot: 128}, point: 1}),
  clutch: from(rest, {handL: {x: -70, y: 312, rot: 6}, handR: {x: 138, y: 392, rot: -8}}),

  coverTag: from(rest, {body: {y: 6}, head: {y: 8, rot: -3}, handL: {x: -70, y: 190, rot: 6}, handR: {x: 128, y: 270, rot: -8}}),
  sign: from(rest, {body: {y: 10, rot: 2}, head: {x: 4, y: 12, rot: 6}, handR: {x: 60, y: 420, rot: -20}, handL: {x: -190, y: 430, rot: -20}}),
  holdUp: from(rest, {head: {rot: 2}, handR: {x: 210, y: 150, rot: 60}}),
  holdBoth: from(rest, {handL: {x: -190, y: 200, rot: -50}, handR: {x: 190, y: 200, rot: 50}}),
  drive: from(rest, {handL: {x: -130, y: 300, rot: 20}, handR: {x: 130, y: 300, rot: -20}}),
  lap: from(rest, {handL: {x: -90, y: 400, rot: 0}, handR: {x: 90, y: 400, rot: 0}}),
  offer: from(rest, {body: {y: 4, rot: 1}, head: {y: 4, rot: 2}, handR: {x: 150, y: 330, rot: 10}}),
  reach: from(rest, {body: {x: 10, rot: 4}, head: {x: 6, rot: 6}, handR: {x: 310, y: 250, rot: 30}}),
  reachL: from(rest, {body: {x: -10, rot: -4}, head: {x: -6, rot: -6}, handL: {x: -310, y: 230, rot: -30}}),
  bang: from(rest, {body: {y: -8}, head: {y: -6}, handL: {x: -200, y: -10, rot: -90}, handR: {x: 200, y: -10, rot: 90}}),
  shrug: from(rest, {body: {y: -6}, head: {rot: 7}, handL: {x: -270, y: 210, rot: -60}, handR: {x: 270, y: 210, rot: 60}}),
  bend: from(rest, {body: {x: -20, y: 40, rot: -16}, head: {x: -10, y: 16, rot: -10}, handL: {x: -230, y: 420, rot: -40}}),
  write: from(rest, {body: {y: 14, rot: 2}, head: {x: 4, y: 18, rot: 5}, handR: {x: 90, y: 400, rot: -10}, handL: {x: -170, y: 430, rot: 0}}),

  counterRest,
  counterHold: from(counterRest, {head: {rot: 1}, handR: {x: 232, y: 200, rot: 60}}),
  counterOffer: from(counterRest, {body: {y: 4}, head: {y: 4, rot: 2}, handR: {x: 120, y: 400, rot: -10}}),
  counterPat: from(counterRest, {head: {y: 10, rot: 4}, handR: {x: 150, y: 360, rot: 20}}),
  lookDown: from(counterRest, {body: {y: 5}, head: {x: 2, y: 13, rot: 3}}),
  leanR: from(counterRest, {body: {x: 8, y: 8, rot: 1.5}, head: {x: 8, y: 14, rot: 7}}),
  recoil: from(counterRest, {body: {y: -11, rot: -1}, head: {x: -5, y: -15, rot: -5}, handL: {x: -274, y: 404, rot: -3}, handR: {x: 276, y: 404, rot: 3}}),
  slump: from(counterRest, {body: {y: 14, rot: 0.6}, head: {x: 5, y: 12, rot: 5}, handL: {x: -268, y: 410, rot: 6}, handR: {x: 270, y: 410, rot: -6}}),
  reachDown: from(counterRest, {body: {x: 14, y: 16, rot: 4}, head: {x: 4, y: 4, rot: -3}, handR: {x: 316, y: 418, rot: 40}}),
  showPlug: from(counterRest, {head: {rot: 0}, handR: {x: 292, y: 66, rot: 74}}),

  turnedL: from(rest, {head: {x: -16, rot: -9}, body: {rot: -2}}),
  hangArms: from(rest, {}),
  hangDown: from(rest, {body: {y: 5}, head: {x: 2, y: 13, rot: 3}}),
  recoilHang: from(rest, {body: {y: -12, rot: -1}, head: {x: -5, y: -16, rot: -5}, handL: {x: -262, y: 400}, handR: {x: 262, y: 400}}),
  slumpHang: from(rest, {body: {y: 14, rot: 0.6}, head: {x: 5, y: 12, rot: 5}}),
};

const face = (p: {b?: [number, number]; b2?: [number, number]; lid?: number; lid2?: number; low?: number; look?: [number, number]; pupil?: number; m?: [number, number, number, number]}): Expression => {
  const [y, rot] = p.b ?? [0, 0];
  const [y2, rot2] = p.b2 ?? [y, rot];
  const [curve, open, width, skew] = p.m ?? [0, 0, 1, 0];
  return {
    browL: {y, rot}, browR: {y: y2, rot: rot2}, lidL: p.lid ?? 0.2, lidR: p.lid2 ?? p.lid ?? 0.2, lidLow: p.low ?? 0,
    look: {x: p.look?.[0] ?? 0, y: p.look?.[1] ?? 0}, pupil: p.pupil ?? 1, mouth: {curve, open, width, skew},
  };
};

export const expressions: Record<string, Expression> = {
  tired: face({b: [0, -7], b2: [-3, -9], lid: 0.42, lid2: 0.46, low: 0.12, look: [0.15, 0.1], m: [-0.25, 0, 1, 0.15]}),
  deadpan: face({b: [7, 0], lid: 0.5, low: 0.16, m: [0, 0, 0.92, 0]}),
  lookDown: face({b: [-4, -4], b2: [3, 3], lid: 0.34, lid2: 0.38, low: 0.05, look: [0, 0.95], m: [-0.3, 0.04, 0.85, 0.2]}),
  alarm: face({b: [-27, -12], b2: [-30, -12], lid: 0, look: [0, 0.75], pupil: 0.72, m: [-0.5, 0.55, 0.66, 0]}),
  dread: face({b: [-12, -20], lid: 0.14, low: 0.1, pupil: 0.82, m: [-0.75, 0.05, 0.9, 0]}),
  suspicious: face({b: [9, 9], b2: [-21, -7], lid: 0.55, lid2: 0.26, low: 0.24, look: [0.85, 0], pupil: 0.95, m: [-0.1, 0, 0.8, 0.7]}),
  wry: face({b: [1, -3], b2: [-14, -9], lid: 0.4, lid2: 0.36, low: 0.26, look: [-0.6, 0], m: [0.5, 0, 0.95, -0.8]}),
  glanceL: face({b: [4, 0], lid: 0.42, low: 0.14, look: [-1.1, 0.1], m: [-0.1, 0, 0.9, 0]}),
  glanceR: face({b: [4, 0], lid: 0.42, low: 0.14, look: [1.1, 0.3], m: [-0.1, 0, 0.9, 0]}),
  relief: face({b: [-8, -8], lid: 0.3, low: 0.2, look: [-0.3, 0], m: [0.6, 0.03, 0.95, 0]}),

  happy: face({b: [-4, -3], lid: 0.06, m: [0.8, 0.06, 1, 0]}),
  delight: face({b: [-14, -6], lid: 0, low: 0.22, look: [0, -0.15], pupil: 1.08, m: [1, 0.42, 1, 0]}),
  warm: face({b: [-3, -5], lid: 0.2, low: 0.12, m: [0.7, 0.03, 0.95, 0]}),
  fond: face({b: [-6, -9], lid: 0.32, low: 0.16, look: [0.95, 0.75], m: [0.85, 0.03, 0.95, 0]}),
  puzzled: face({b: [4, 6], b2: [-14, -9], lid: 0.16, look: [0.2, 0], m: [-0.3, 0.03, 0.8, 0.5]}),
  curious: face({b: [-13, -9], lid: 0, look: [0.1, -0.8], m: [-0.1, 0.2, 0.5, 0]}),
  sad: face({b: [-4, -19], lid: 0.24, look: [-0.1, 0.55], m: [-0.9, 0, 0.75, 0]}),
  laugh: face({b: [-12, -4], lid: 0.62, low: 0.5, m: [1, 0.7, 1.1, 0]}),
  smirk: face({b: [2, 2], b2: [-15, -8], lid: 0.28, lid2: 0.2, low: 0.18, look: [0.2, 0], m: [0.65, 0.02, 0.95, 0.8]}),
  stern: face({b: [9, 8], lid: 0.26, low: 0.12, m: [-0.25, 0, 0.9, 0]}),
  blank: face({b: [0, 0], lid: 0.3, m: [0.05, 0, 0.8, 0]}),
  polite: face({b: [-4, 0], lid: 0.3, low: 0.1, m: [0.45, 0, 0.95, 0]}),
  asleep: face({b: [0, -4], lid: 1, m: [0.1, 0.05, 0.6, 0]}),
  soft: face({b: [-7, -12], lid: 0.28, low: 0.1, look: [0, 0.3], m: [0.25, 0, 0.8, 0]}),
  shout: face({b: [-16, -4], lid: 0, m: [-0.5, 0.9, 0.95, 0]}),
  worried: face({b: [-8, -17], lid: 0.1, look: [-0.7, 0.1], m: [-0.5, 0.05, 0.75, 0.2]}),
};
