import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

/** Shared SVG defs. Mount once per <svg>. */
export const PaperDefs: React.FC = () => {
  const href = staticFile('paper.png');
  const [handle] = useState(() => delayRender('paper texture and fonts'));
  useEffect(() => {
    const img = new Image();
    img.src = href;
    Promise.all([
      img.decode(),
      document.fonts.load('700 40px "Barlow Condensed"'),
      document.fonts.load('600 40px "Barlow Condensed"'),
      document.fonts.load('400 40px "Alfa Slab One"'),
      document.fonts.load('700 40px "Kalam"'),
      document.fonts.load('400 40px "Patrick Hand"'),
    ]).then(() => continueRender(handle));
  }, [handle, href]);
  return (
    <defs>
      <pattern id="paper" width={512} height={512} patternUnits="userSpaceOnUse">
        <image href={href} width={512} height={512} />
      </pattern>
    </defs>
  );
};

/** One piece of cut paper: flat colour, grain that travels with the piece, and a thin lit edge. */
export const Paper: React.FC<{d: string; fill: string; grain?: number; edge?: number}> = ({
  d,
  fill,
  grain = 0.8,
  edge = 0.16,
}) => (
  <g>
    <path d={d} fill={fill} />
    <path d={d} fill="url(#paper)" opacity={grain} style={{mixBlendMode: 'multiply'}} />
    {edge > 0 && <path d={d} fill="none" stroke="#fff" strokeOpacity={edge} strokeWidth={1.6} />}
  </g>
);

/** Lifts a group of pieces off whatever is behind it. */
export const Lift: React.FC<{h?: number; children: React.ReactNode; transform?: string}> = ({h = 8, children, transform}) => (
  <g transform={transform} style={{filter: `drop-shadow(${-h * 0.45}px ${h}px ${h * 0.8}px rgba(12,14,38,.42))`}}>
    {children}
  </g>
);

export const rect = (x: number, y: number, w: number, h: number, skew = 0) =>
  `M${x + skew} ${y} L${x + w} ${y + skew} L${x + w - skew} ${y + h} L${x} ${y + h - skew}Z`;

export const round = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

export const oval = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
