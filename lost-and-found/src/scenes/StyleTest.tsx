import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import data from '../../episodes/style-test.json';
import {Camera, Layer} from '../lib/Camera.tsx';
import {flapCells} from '../lib/flap.ts';
import {easeBack, resolveCues, swing} from '../lib/motion.ts';
import {PaperDefs} from '../lib/Paper.tsx';
import {SafeZones} from '../lib/SafeZones.tsx';
import {LuggageTag} from '../props/LuggageTag.tsx';
import {DellArms, DellBody} from '../puppet/Dell.tsx';
import {expressions as dellExpressions, poses as dellPoses} from '../puppet/poses.ts';
import {Counter, Lamp, Light, Shelves, Sign, Wall, Window} from './Station.tsx';

export const StyleTest: React.FC<{showSafeZones: boolean}> = ({showSafeZones}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pose = resolveCues(data.dell.poses, dellPoses, t, easeBack);
  const expression = resolveCues(data.dell.expressions, dellExpressions, t);
  const cells = React.useMemo(() => flapCells(data.tag.initial, data.tag.changes, fps), [fps]);
  const lamp = 1.3 * Math.sin(t * 1.5 + 1);
  const shiver = data.tag.changes.some((c) => t > c.at && t < c.at + c.spin) ? Math.sin(frame * 2.4) * 0.7 : 0;
  const at = 'translate(460 850)';

  return (
    <AbsoluteFill style={{backgroundColor: '#141d3f'}}>
      <Audio src={staticFile('style-test.wav')} />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <PaperDefs />
        <Camera keys={data.camera} t={t}>
          <Layer depth={0.72}><Wall /><Window t={t} /><Shelves /><Sign /></Layer>
          <Layer depth={1}>
            <g transform={at}>
              <DellBody id="dell" pose={pose} expression={expression} t={t} blinks={data.dell.blinks} />
            </g>
            <Counter />
            <g transform={at}><DellArms pose={pose} /></g>
          </Layer>
          <Layer depth={0.86}><Lamp angle={lamp} /></Layer>
          <Layer depth={1}><Light angle={lamp} /></Layer>
          {/* Tags are drawn after the lighting: they belong to Dell's sight, and must always read. */}
          <Layer depth={1}>
            <g transform={`${at} translate(${pose.body.x} ${pose.body.y})`}>
              <LuggageTag id="dell-tag" cells={cells} frame={frame} unit={data.tag.unit}
                angle={swing(t, data.tag.impulses)} trail={swing(t, data.tag.impulses, 2.6, 0.12) + shiver} />
            </g>
          </Layer>
        </Camera>
        {showSafeZones && <SafeZones />}
      </svg>
    </AbsoluteFill>
  );
};
