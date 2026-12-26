import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/alfa-slab-one/latin-400.css';
import React from 'react';
import {Composition, Still} from 'remotion';
import styleTest from '../episodes/style-test.json';
import {DellSheet} from './scenes/DellSheet.tsx';
import {StyleTest} from './scenes/StyleTest.tsx';

const FPS = 30;

export const Root: React.FC = () => (
  <>
    <Composition id="StyleTest" component={StyleTest} width={1080} height={1920} fps={FPS}
      durationInFrames={Math.round(styleTest.duration * FPS)} defaultProps={{showSafeZones: false}} />
    <Still id="DellSheet" component={DellSheet} width={1500} height={1240} />
  </>
);
