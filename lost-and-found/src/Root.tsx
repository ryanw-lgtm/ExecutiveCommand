import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/alfa-slab-one/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import '@fontsource/patrick-hand/latin-400.css';
import React from 'react';
import {Composition, Still} from 'remotion';
import styleTest from '../episodes/style-test.json';
import {EPISODES} from '../episodes/generated/index.ts';
import {buildTimeline} from './lib/timeline.ts';
import {DellSheet} from './scenes/DellSheet.tsx';
import {Episode} from './scenes/Episode.tsx';
import {Profile} from './scenes/Profile.tsx';
import {StyleTest} from './scenes/StyleTest.tsx';

const FPS = 30;

export const Root: React.FC = () => (
  <>
    <Composition id="StyleTest" component={StyleTest} width={1080} height={1920} fps={FPS}
      durationInFrames={Math.round(styleTest.duration * FPS)} defaultProps={{showSafeZones: false}} />
    {Object.entries(EPISODES).map(([id, {episode, voice}]) => (
      <Composition key={id} id={id.toUpperCase()} component={Episode} width={1080} height={1920} fps={FPS}
        durationInFrames={Math.round(buildTimeline(episode, voice, FPS).duration * FPS)}
        defaultProps={{episode, voice, showSafeZones: false}} />
    ))}
    <Still id="DellSheet" component={DellSheet} width={1500} height={1240} />
    <Still id="Profile" component={Profile} width={1080} height={1080} />
  </>
);
