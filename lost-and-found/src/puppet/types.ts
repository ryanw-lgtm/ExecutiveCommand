type P = {x: number; y: number};

/** Everything here is a plain number, so any two poses can be blended. */
export type Pose = {
  body: {x: number; y: number; rot: number};
  head: {x: number; y: number; rot: number};
  /** Hand targets relative to the neck. Elbows are solved. */
  handL: P & {rot: number};
  handR: P & {rot: number};
  /** 0 to 1: how far the index finger is out. */
  point: number;
};

export type Expression = {
  /** y up is negative. rot positive tips the inner end down. */
  browL: {y: number; rot: number};
  browR: {y: number; rot: number};
  /** 0 open, 1 shut. */
  lidL: number;
  lidR: number;
  lidLow: number;
  look: P;
  /** Pupil scale. */
  pupil: number;
  mouth: {curve: number; open: number; width: number; skew: number};
};
