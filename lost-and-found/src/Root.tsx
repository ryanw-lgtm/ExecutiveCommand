import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/alfa-slab-one/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import React from 'react';
import {Composition, Still} from 'remotion';
import styleTest from '../episodes/style-test.json';
import s1e01 from '../episodes/s1e01.json';
import s1e01Voice from '../episodes/generated/s1e01.voice.json';
import {buildTimeline} from './lib/timeline.ts';
import {DellSheet} from './scenes/DellSheet.tsx';
import {Episode} from './scenes/Episode.tsx';
import {StyleTest} from './scenes/StyleTest.tsx';

const FPS = 30;

export const Root: React.FC = () => (
  <>
    <Composition id="StyleTest" component={StyleTest} width={1080} height={1920} fps={FPS}
      durationInFrames={Math.round(styleTest.duration * FPS)} defaultProps={{showSafeZones: false}} />
    <Composition id="S1E01" component={Episode} width={1080} height={1920} fps={FPS}
      durationInFrames={Math.round(buildTimeline(s1e01, s1e01Voice, FPS).duration * FPS)}
      defaultProps={{episode: s1e01, voice: s1e01Voice, showSafeZones: false}} />
    <Still id="DellSheet" component={DellSheet} width={1500} height={1240} />
  </>
);
