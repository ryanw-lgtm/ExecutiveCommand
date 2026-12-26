import React, {createContext, useContext} from 'react';
import {ease, lerp} from './motion.ts';

/** Where the subject sits on screen: the centre of the area the apps leave clear. */
export const FOCUS = {x: 459, y: 800};
export type CameraKey = {t: number; x: number; y: number; zoom: number};

const Ctx = createContext({x: FOCUS.x, y: FOCUS.y, zoom: 1});

export const Camera: React.FC<{keys: CameraKey[]; t: number; children: React.ReactNode}> = ({keys, t, children}) => {
  let i = 0;
  while (i < keys.length - 2 && t >= keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1] ?? a;
  const p = a === b ? 0 : ease((t - a.t) / (b.t - a.t));
  return (
    <Ctx.Provider value={{x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), zoom: lerp(a.zoom, b.zoom, p)}}>
      {children}
    </Ctx.Provider>
  );
};

/** depth 1 moves with the camera; less than 1 is further away and moves less. */
export const Layer: React.FC<{depth: number; children: React.ReactNode}> = ({depth, children}) => {
  const c = useContext(Ctx);
  const z = 1 + (c.zoom - 1) * depth;
  const x = lerp(FOCUS.x, c.x, depth);
  const y = lerp(FOCUS.y, c.y, depth);
  return <g transform={`translate(${FOCUS.x} ${FOCUS.y}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};
