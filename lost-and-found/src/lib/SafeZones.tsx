import React from 'react';

/** Review overlay: the bottom 20% and right 15% are covered by app buttons. */
export const SafeZones: React.FC = () => (
  <path d="M918 0 H1080 V1920 H0 V1536 H918Z" fill="#ff2d6f" opacity={0.35} />
);
