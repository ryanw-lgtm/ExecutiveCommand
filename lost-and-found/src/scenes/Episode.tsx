import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Camera, Layer} from '../lib/Camera.tsx';
import {Captions} from '../lib/Captions.tsx';
import {flapCells} from '../lib/flap.ts';
import {clamp, ease, easeBack, lerp, rand, resolveCues, swing} from '../lib/motion.ts';
import {PaperDefs} from '../lib/Paper.tsx';
import {SafeZones} from '../lib/SafeZones.tsx';
import {buildTimeline, LEVEL_RATE, Sound, TimedLine, TimedShot, VoiceBook} from '../lib/timeline.ts';
import {Boot, carries, Glint, Note, Plug, Ring} from '../props/Items.tsx';
import {LuggageTag} from '../props/LuggageTag.tsx';
import {DellArms, DellBody} from '../puppet/Dell.tsx';
import {talking} from '../puppet/parts.tsx';
import {Person} from '../puppet/Person.tsx';
import {expressions, poses} from '../puppet/poses.ts';
import {Mirror, MirrorFrame, Tabletop} from './Closeups.tsx';
import {BoardGlow, doorAt, LobbyBack, signAt} from './Lobby.tsx';
import {Banner, Choice} from './Overlays.tsx';
import {Counter, CounterEdge, Lamp, Light, Shelves, Sign, Wall, Window} from './Station.tsx';

const CAPTION_Y = 1432;

/** Everyone blinks every few seconds, each on their own schedule. */
const blinksFor = (who: string, upTo: number) => {
  const seed = [...who].reduce((a, c) => a + c.charCodeAt(0), 0);
  const out: number[] = [];
  for (let t = 0.9 + rand(seed) * 1.5, i = 0; t < upTo; t += 1.9 + rand(seed + ++i) * 2.6) out.push(t);
  return out;
};

type Actor = any;

const useActor = (a: Actor, shot: TimedShot, t: number) => {
  const pose = resolveCues(a.poses, poses, t, easeBack);
  let expression = resolveCues(a.expressions, expressions, t);
  const line = shot.lines.find((l: TimedLine) => !l.vo && l.speaker === a.who.toUpperCase() && t >= l.start && t < l.end);
  if (line) expression = talking(expression, line.clip.levels[Math.floor((t - line.start) * LEVEL_RATE)] ?? 0);
  let at = {x: a.x, y: a.y, scale: a.scale ?? 1};
  let stride = 0;
  if (a.walk) {
    const p = clamp((t - a.walk.t) / a.walk.dur);
    const e = lerp(p, ease(p), 0.5);
    const [x, y, s] = a.walk.from;
    at = {x: lerp(x, at.x, e), y: lerp(y, at.y, e), scale: lerp(s, at.scale, e)};
    if (p > 0 && p < 1) {
      stride = Math.sin(p * a.walk.dur * 12.6);
      at.y -= Math.abs(Math.sin(p * a.walk.dur * 6.3)) * 9;
    }
    if (t < a.walk.t) at.scale = 0;
  }
  return {pose, expression, at, stride};
};

const place = (at: {x: number; y: number; scale: number}) => `translate(${at.x} ${at.y}) scale(${at.scale})`;

const LobbyPerson: React.FC<{a: Actor; shot: TimedShot; t: number; clock: number}> = ({a, shot, t, clock}) => {
  const {pose, expression, at, stride} = useActor(a, shot, t);
  if (at.scale === 0) return null;
  return (
    <g transform={place(at)}>
      <Person id={`p-${a.who}`} who={a.who} pose={pose} expression={expression} t={clock} blinks={blinksFor(a.who, clock + 1)}
        stance={a.full ? 'standing' : a.carry ? 'seated' : 'none'} stride={stride} ringL={a.holdL === 'ring'} carry={a.carry && carries[a.carry]}>
        {/* A tag tucked behind whatever they are holding: only its string shows. */}
        {a.carry && <path d="M-60 0 Q-34 120 0 236 M60 0 Q34 120 0 236" stroke="#d9b77c" strokeWidth={6} fill="none" />}
      </Person>
    </g>
  );
};

const Tag: React.FC<{a: Actor; shot: TimedShot; t: number; frame: number; fps: number}> = ({a, shot, t, frame, fps}) => {
  const {pose, at} = useActor(a, shot, t);
  const g = a.tag;
  if (!g || !g.initial || at.scale === 0) return null;
  const seen = Math.min(g.appearAt === undefined ? 1 : ease((t - g.appearAt) / 0.3), g.until === undefined ? 1 : 1 - ease((t - g.until) / 0.2));
  if (seen <= 0) return null;
  const changes = g.changes ?? [];
  const cells = flapCells(g.initial, changes, fps);
  const spin = changes.some((c: any) => t > c.at && t < c.at + c.spin) ? Math.sin(frame * 2.4) * 0.7 : 0;
  const swapped = (g.unitChanges ?? []).filter((c: any) => t >= c.at + 0.1).pop();
  const flip = (g.unitChanges ?? []).reduce((m: number, c: any) => Math.min(m, clamp(Math.abs(t - c.at - 0.1) / 0.1)), 1);
  const kicks = g.impulses ?? [];
  return (
    <g opacity={seen} transform={`${place(at)} translate(${pose.body.x} ${pose.body.y - (1 - seen) * (g.appearAt === undefined ? 0 : 60)})`}>
      <LuggageTag id={`tag-${a.who}`} cells={cells} frame={frame} unit={swapped?.to ?? g.unit} unitFlip={flip}
        angle={swing(t + 3, kicks.map((k: any) => ({...k, t: k.t + 3})))} trail={swing(t + 3, kicks.map((k: any) => ({...k, t: k.t + 3})), 2.6, 0.12) + spin} />
    </g>
  );
};

const Prop: React.FC<{p: any; shot: TimedShot; t: number; layer: 'item' | 'note'}> = ({p, shot, t, layer}) => {
  if ((p.use === 'note') !== (layer === 'note')) return null;
  const u = t - (p.at ?? -10);
  const fade = p.fadeAt === undefined ? null : shot.fades[p.fadeAt];
  const gone = fade ? ease((t - fade.t) / fade.dur) : 0;
  if (gone >= 1) return null;
  if (p.use === 'ring') return u < -0.2 ? null : <g transform={`translate(${p.x} ${p.y}) scale(${p.scale})`}><Ring u={u} /></g>;
  if (u < 0) return null;
  const drop = p.in === 'drop' ? clamp(u / 0.14) : 1;
  const bounce = p.in === 'drop' && u > 0.14 ? Math.sin((u - 0.14) * 22) * Math.exp(-(u - 0.14) * 9) * 0.07 : 0;
  const lift = (1 - drop * drop) * -900 - gone * 70;
  return (
    <g opacity={1 - gone} style={gone ? {filter: `blur(${gone * 5}px) brightness(${1 + gone * 1.2})`} : undefined}
      transform={`translate(${p.x} ${p.y + lift}) scale(${(p.scale ?? 1) * (1 + bounce)} ${(p.scale ?? 1) * (1 - bounce)})`}>
      {p.use === 'boot' && <Boot t={t} drip={p.drip} />}
      {p.use === 'note' && <Note lines={p.lines} string={p.string && [p.string[0] - p.x, p.string[1] - p.y]} angle={swing(t + 2, [{t: 2, amp: p.in ? 7 : 4}], 1.3)} />}
    </g>
  );
};

/** Dark at the edges of frame, warm in the middle. Lobby and close-ups. */
const Gloom: React.FC<{warm?: boolean}> = ({warm}) => (
  <g>
    <defs>
      <radialGradient id="gloom" gradientUnits="userSpaceOnUse" cx={470} cy={760} r={1060}>
        <stop offset="0" stopColor="#fff8ea" /><stop offset=".4" stopColor={warm ? '#ffe9c2' : '#f2e2cf'} />
        <stop offset=".72" stopColor={warm ? '#a9a2bd' : '#8f98c6'} /><stop offset="1" stopColor="#3f4a86" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#gloom)" style={{mixBlendMode: 'multiply'}} />
  </g>
);

const Shot: React.FC<{shot: TimedShot; t: number; clock: number; frame: number; fps: number}> = ({shot, t: real, clock, frame, fps}) => {
  const frozen = shot.freezeAt !== undefined && real > shot.freezeAt;
  const t = frozen ? shot.freezeAt : real;
  const world = frozen ? clock - (real - t) : clock;
  const actors: Actor[] = shot.actors ?? [];
  const lamp = 1.3 * Math.sin(world * 1.5 + 1);
  const tags = actors.map((a) => <Tag key={a.who} a={a} shot={shot} t={t} frame={frozen ? Math.round(t * fps) : frame} fps={fps} />);
  const items = (layer: 'item' | 'note') => (shot.props ?? []).map((p: any, i: number) => <Prop key={i} p={p} shot={shot} t={t} layer={layer} />);
  const dell = actors.find((a) => a.who === 'dell');

  let content: React.ReactNode;
  if (shot.set === 'counter' && dell) {
    const {pose, expression, at} = useActor(dell, shot, t);
    content = (
      <>
        <Layer depth={0.72}><Wall /><Window t={world} /><Shelves /><Sign /></Layer>
        <Layer depth={1}>
          <g transform={place(at)}><DellBody id="dell" pose={pose} expression={expression} t={world} blinks={blinksFor('dell', world + 1)} /></g>
          <Counter />
          <g transform={place(at)}><DellArms pose={pose} holdR={dell.holdR === 'plug' && <Plug />} /></g>
          {items('item')}
        </Layer>
        <Layer depth={0.86}><Lamp angle={lamp} /></Layer>
        <Layer depth={1}><Light angle={lamp} />{items('note')}{tags}</Layer>
      </>
    );
  } else if (shot.set === 'lobby') {
    const sign = signAt(t, shot.signOff);
    content = (
      <>
        <Layer depth={1}>
          <LobbyBack t={world} door={doorAt(t, shot.door)} sign={sign} />
          {actors.map((a) => <LobbyPerson key={a.who} a={a} shot={shot} t={t} clock={world} />)}
          {shot.counter && <CounterEdge />}
        </Layer>
        <Gloom />
        <Layer depth={1}>
          <BoardGlow on={sign} />
          {tags}
          {actors.map((a, i) => a.holdL === 'ring' && (
            <g key={a.who} transform={`translate(${a.x - 18} ${a.y + 306})`}><Glint u={t - (shot.sounds.filter((s: Sound) => s.use === 'glint')[i]?.t ?? 99)} /></g>
          ))}
        </Layer>
      </>
    );
  } else if (shot.set === 'tabletop') {
    content = <><Layer depth={1}><Tabletop />{items('item')}</Layer><Gloom warm /><Layer depth={1}>{items('note')}</Layer></>;
  } else if (shot.set === 'mirror' && dell) {
    const {pose, expression, at} = useActor(dell, shot, t);
    content = (
      <>
        <Layer depth={1}>
          <Mirror t={world}>
            <g transform={`${place(at)} scale(-1 1)`}>
              <DellBody id="dell" pose={pose} expression={expression} t={world} blinks={blinksFor('dell', world + 1)} />
              <DellArms pose={pose} />
            </g>
          </Mirror>
          <MirrorFrame />
        </Layer>
        <Gloom />
        <Layer depth={1}>{tags}</Layer>
      </>
    );
  } else throw new Error(`Shot ${shot.id}: unknown set "${shot.set}"`);

  return (
    <>
      <Camera keys={shot.camera} t={real}>
        <g style={frozen ? {filter: `saturate(${lerp(1, 0.3, ease((real - t) / 0.25))}) brightness(${lerp(1, 0.72, ease((real - t) / 0.25))})`} : undefined}>{content}</g>
      </Camera>
      {frozen && real - t < 0.12 && <rect width={1080} height={1920} fill="#fff" opacity={0.7 * (1 - (real - t) / 0.12)} />}
      {shot.choice && <Choice c={shot.choice} second={shot.choice.second.at} t={real} />}
      {shot.banner && <Banner text={shot.banner.text} u={t - shot.banner.at} />}
    </>
  );
};

export const Episode: React.FC<{episode: any; voice: VoiceBook; showSafeZones: boolean}> = ({episode, voice, showSafeZones}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const timeline = React.useMemo(() => buildTimeline(episode, voice, fps), [episode, voice, fps]);
  const clock = frame / fps;
  const shot = [...timeline.shots].reverse().find((s) => clock >= s.from - 1e-6)!;
  const t = clock - shot.from;
  return (
    <AbsoluteFill style={{backgroundColor: '#141d3f'}}>
      <Audio src={staticFile(`${episode.id}.wav`)} />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <PaperDefs />
        <Shot key={shot.id} shot={shot} t={t} clock={clock} frame={Math.round(t * fps)} fps={fps} />
        {showSafeZones && <SafeZones />}
      </svg>
      <Captions lines={shot.lines} t={t} y={shot.captionY ?? CAPTION_Y} />
    </AbsoluteFill>
  );
};
