import {Expression, Pose} from './types.ts';

export const dellPoses: Record<string, Pose> = {
  counterRest: {
    body: {x: 0, y: 0, rot: 0}, head: {x: 0, y: 0, rot: -2},
    handL: {x: -262, y: 408, rot: 8}, handR: {x: 262, y: 408, rot: -8},
  },
  lookDown: {
    body: {x: 0, y: 5, rot: 0}, head: {x: 2, y: 13, rot: 3},
    handL: {x: -262, y: 408, rot: 8}, handR: {x: 262, y: 408, rot: -8},
  },
  recoil: {
    body: {x: 0, y: -11, rot: -1}, head: {x: -5, y: -15, rot: -5},
    handL: {x: -274, y: 404, rot: -3}, handR: {x: 276, y: 404, rot: 3},
  },
  slump: {
    body: {x: 0, y: 14, rot: 0.6}, head: {x: 5, y: 12, rot: 5},
    handL: {x: -268, y: 410, rot: 6}, handR: {x: 270, y: 410, rot: -6},
  },
};

export const dellExpressions: Record<string, Expression> = {
  tired: {
    browL: {y: 0, rot: -7}, browR: {y: -3, rot: -9}, lidL: 0.42, lidR: 0.46, lidLow: 0.12,
    look: {x: 0.15, y: 0.1}, pupil: 1, mouth: {curve: -0.25, open: 0, width: 1, skew: 0.15},
  },
  deadpan: {
    browL: {y: 7, rot: 0}, browR: {y: 7, rot: 0}, lidL: 0.5, lidR: 0.5, lidLow: 0.16,
    look: {x: 0, y: 0}, pupil: 1, mouth: {curve: 0, open: 0, width: 0.92, skew: 0},
  },
  lookDown: {
    browL: {y: -4, rot: -4}, browR: {y: 3, rot: 3}, lidL: 0.34, lidR: 0.38, lidLow: 0.05,
    look: {x: 0, y: 0.95}, pupil: 1, mouth: {curve: -0.3, open: 0.04, width: 0.85, skew: 0.2},
  },
  alarm: {
    browL: {y: -27, rot: -12}, browR: {y: -30, rot: -12}, lidL: 0, lidR: 0, lidLow: 0,
    look: {x: 0, y: 0.75}, pupil: 0.72, mouth: {curve: -0.5, open: 0.55, width: 0.66, skew: 0},
  },
  dread: {
    browL: {y: -12, rot: -20}, browR: {y: -12, rot: -20}, lidL: 0.14, lidR: 0.14, lidLow: 0.1,
    look: {x: 0, y: 0}, pupil: 0.82, mouth: {curve: -0.75, open: 0.05, width: 0.9, skew: 0},
  },
  suspicious: {
    browL: {y: 9, rot: 9}, browR: {y: -21, rot: -7}, lidL: 0.55, lidR: 0.26, lidLow: 0.24,
    look: {x: 0.85, y: 0}, pupil: 0.95, mouth: {curve: -0.1, open: 0, width: 0.8, skew: 0.7},
  },
  wry: {
    browL: {y: 1, rot: -3}, browR: {y: -14, rot: -9}, lidL: 0.4, lidR: 0.36, lidLow: 0.26,
    look: {x: -0.6, y: 0}, pupil: 1, mouth: {curve: 0.5, open: 0, width: 0.95, skew: -0.8},
  },
};
