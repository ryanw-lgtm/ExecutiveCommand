import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Camera, Layer} from '../lib/Camera.tsx';
import {Captions} from '../lib/Captions.tsx';
import {flapCells} from '../lib/flap.ts';
import {clamp, ease, easeBack, lerp, rand, resolveCues, swing} from '../lib/motion.ts';
import {Lift, Paper, PaperDefs} from '../lib/Paper.tsx';
import {SafeZones} from '../lib/SafeZones.tsx';
import {buildTimeline, LEVEL_RATE, Sound, TimedLine, TimedShot, VoiceBook} from '../lib/timeline.ts';
import {Boot, carries, Glint, Note, Plug, Ring} from '../props/Items.tsx';
import * as M from '../props/More.tsx';
import {LuggageTag} from '../props/LuggageTag.tsx';
import {DellArms, DellBody} from '../puppet/Dell.tsx';
import {Dog, dogLooks} from '../puppet/Dog.tsx';
import {talking} from '../puppet/parts.tsx';
import {Leg, Person} from '../puppet/Person.tsx';
import {expressions, poses} from '../puppet/poses.ts';
import {Mirror, MirrorFrame, Tabletop} from './Closeups.tsx';
import {BoardGlow, doorAt, LobbyBack, signAt} from './Lobby.tsx';
import {Banner, Choice} from './Overlays.tsx';
import {Avalanche, Backroom, Bus, BusInside, Desk, Fumes, glowAt, Headlights, LaneBack, LaneSnow, RearView, RiverBridge, Road, ROAD, TagRoomBack, TagRoomFront, WatchPlay} from './Places.tsx';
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
    if (t < a.walk.t && !a.walk.wait) at.scale = 0;
  }
  if ((a.vanish !== undefined && t >= a.vanish) || (a.showAt !== undefined && t < a.showAt)) at.scale = 0;
  return {pose, expression, at, stride};
};

const place = (at: {x: number; y: number; scale: number}) => `translate(${at.x} ${at.y}) scale(${at.scale})`;

/** Small things people hold, kept level. Drawn at the palm. */
const held = (name: string | undefined, t: number): React.ReactNode => {
  switch (name) {
    case undefined: case 'plug': case 'ring': return undefined;
    case 'leash': return <g transform="translate(0 60) scale(.8)"><M.Leash /></g>;
    case 'badge': return <g transform="translate(-52 46) scale(.8)"><M.Badge /></g>;
    case 'keys': return <g transform="translate(0 -6) scale(.95)"><M.Keys swing={Math.sin(t * 5) * 16} /></g>;
    case 'cup': return <g transform="translate(0 50)"><M.Cup /></g>;
    case 'pen': return <g transform="translate(-70 80) rotate(-20) scale(.85)"><M.Pen /></g>;
    case 'umbrella': return <g transform="translate(0 160) scale(.85)"><M.Umbrella /></g>;
    case 'clipboard': return <g transform="translate(0 90) scale(.8)"><M.Clipboard /></g>;
    case 'tickets': return <g>{[-22, -4, 16].map((r) => <g key={r} transform={`rotate(${r}) translate(0 -60) scale(.8)`}><M.Ticket /></g>)}</g>;
    case 'glove': return <g transform="translate(-60 90) scale(.85)"><M.Glove /></g>;
    case 'watch': return <g transform="translate(0 40) scale(.5)"><M.Watch t={t} /></g>;
    default: throw new Error(`Nobody knows how to hold "${name}"`);
  }
};
const now = (v: any, t: number) => (Array.isArray(v) ? v.reduce((o: any, k: any) => (t >= k.t ? k.use : o), undefined) : v) || undefined;

const LobbyPerson: React.FC<{a: Actor; shot: TimedShot; t: number; clock: number}> = ({a, shot, t, clock}) => {
  if (a.who === 'dog') {
    const {at, stride} = useActor({...a, poses: [{t: 0, use: 'rest'}], expressions: [{t: 0, use: 'happy'}]}, shot, t);
    if (at.scale === 0) return null;
    const look = resolveCues(a.looks, dogLooks, t, ease);
    return <g transform={`${place(at)} scale(${a.flip ? -1 : 1} 1)`}><Dog t={clock} l={{...look, walk: a.walk && stride === 0 ? 0 : look.walk ?? 0, blink: Math.sin(clock * 1.7) > 0.985 ? 1 : 0}} leash={a.leash} /></g>;
  }
  const {pose, expression, at, stride} = useActor(a, shot, t);
  if (at.scale === 0) return null;
  const blinks = blinksFor(a.who, clock + 1);
  const dim = a.dim ? {filter: `brightness(${a.dim})`} : undefined;
  if (a.who === 'dell') return (
    <g transform={place(at)} style={dim}>
      {a.full && ([-1, 1] as const).map((s) => <Leg key={s} side={s} pants="#3b4058" boots="#33293a" top={500} foot={860} lift={Math.max(0, stride * s) * 34} />)}
      <DellBody id="dell" pose={pose} expression={expression} t={clock} blinks={blinks} />
      <DellArms pose={pose} inL={held(now(a.holdL, t), clock)} inR={held(now(a.holdR, t), clock)} />
    </g>
  );
  const drop = a.carryDrop === undefined ? 0 : ease((t - a.carryDrop) / 0.4);
  return (
    <g transform={place(at)} style={dim}>
      <Person id={`p-${a.who}`} who={a.who} pose={pose} expression={expression} t={clock} blinks={blinks}
        stance={a.full ? 'standing' : a.seated || (a.carry && !a.stand) ? 'seated' : 'none'} stride={stride} ringL={a.holdL === 'ring'} inL={held(now(a.holdL, t), clock)} inR={held(now(a.holdR, t), clock)}
        carry={a.carry && <g transform={`translate(0 ${drop * 420 - ease((t - (a.cover ?? 99)) / 0.3) * 120})`}>{carries[a.carry]}</g>}>
        {/* A tag tucked behind whatever they are holding: only its string shows. */}
        {a.carry && drop < 0.5 && <path d="M-60 0 Q-34 120 0 236 M60 0 Q34 120 0 236" stroke="#d9b77c" strokeWidth={6} fill="none" />}
        {a.back && <g transform={`rotate(${swing(t + 3, [])} 0 0)`}><Lift h={10}><Paper d="M-120 74 L120 72 L174 120 L172 326 L-173 323 L-174 122Z" fill="#d9b276" edge={0.4} /></Lift></g>}
        {a.vest && <M.Vest />}
        {a.badge && !(a.tag?.initial && (a.tag.appearAt === undefined || t > a.tag.appearAt) && (a.tag.until === undefined || t < a.tag.until)) && <g transform="translate(80 112) scale(.5)"><M.Badge /></g>}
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
      <LuggageTag id={`tag-${a.who}${a.key ?? ''}`} cells={cells} frame={frame} unit={swapped?.to ?? g.unit} unitFlip={flip}
        angle={swing(t + 3, kicks.map((k: any) => ({...k, t: k.t + 3})))} trail={swing(t + 3, kicks.map((k: any) => ({...k, t: k.t + 3})), 2.6, 0.12) + spin} />
    </g>
  );
};

const drawProp = (p: any, t: number): React.ReactNode => {
  switch (p.use) {
    case 'boot': return <Boot t={t} drip={p.drip} />;
    case 'hearingAid': return <M.HearingAid />;
    case 'badge': return <M.Badge />;
    case 'umbrella': return <M.Umbrella />;
    case 'leash': return <M.Leash />;
    case 'mug': return <M.Mug t={t} steam={p.steam ?? 0} />;
    case 'poster': return <M.Poster />;
    case 'sinkNote': return <M.SinkNote />;
    case 'watch': return <M.Watch t={t} />;
    case 'keys': return <M.Keys swing={p.swing ? Math.sin(t * 5) * p.swing : 0} />;
    case 'glove': return <M.Glove />;
    case 'hat': return <M.Hat />;
    case 'pen': return <M.Pen />;
    case 'cup': return <M.Cup />;
    case 'clipboard': return <M.Clipboard pages={p.pages} />;
    case 'tickets': return <M.Tickets u={t - (p.at ?? 0)} over={p.over ?? 1.8} />;
    case 'lever': return <M.Lever down={glowAt(p.throws, t, 0)} />;
    case 'bolt': return <M.Bolt shut={glowAt(p.throws, t, 0)} />;
    case 'hand': return <M.Hand who={p.who ?? 'dell'} grip={glowAt(p.grips, t, p.grip ?? 0)}>{p.hold === 'pen' && <g transform="translate(-60 150) rotate(20)"><M.Pen /></g>}{p.hold === 'keys' && <g transform="translate(-90 30) scale(1.3)"><M.Keys swing={Math.sin(t * 5) * 18} /></g>}{p.hold === 'watch' && <g transform="translate(-130 -40)"><M.Watch t={t} /></g>}</M.Hand>;
    case 'fumes': return <Fumes t={t} x={0} y={0} k={1} />;
    default: throw new Error(`Unknown prop "${p.use}"`);
  }
};

/** keys: {t, x, y, rot, scale} moves a prop between places. */
const moved = (p: any, t: number) => {
  let v = {x: p.x, y: p.y, rot: p.rot ?? 0, scale: p.scale ?? 1};
  for (const k of p.keys ?? []) { if (t < k.t) break; const e = ease((t - k.t) / (k.dur ?? 0.35)); v = {x: lerp(v.x, k.x ?? v.x, e), y: lerp(v.y, k.y ?? v.y, e), rot: lerp(v.rot, k.rot ?? v.rot, e), scale: lerp(v.scale, k.scale ?? v.scale, e)}; }
  return v;
};

const Prop: React.FC<{p: any; shot: TimedShot; t: number; layer: 'item' | 'note' | 'back'}> = ({p, shot, t, layer}) => {
  if ((p.use === 'note' || p.top ? 'note' : p.back ? 'back' : 'item') !== layer) return null;
  const u = t - (p.at ?? -10);
  const fade = p.fadeAt === undefined ? null : shot.fades[p.fadeAt];
  const gone = Math.max(fade ? ease((t - fade.t) / fade.dur) : 0, p.until === undefined ? 0 : ease((t - p.until) / 0.8));
  if (gone >= 1) return null;
  const m = moved(p, t);
  if (p.use === 'ring') return u < -0.2 ? null : <g opacity={1 - gone} transform={`translate(${m.x} ${m.y}) scale(${m.scale})`}><Ring u={u} /></g>;
  if (u < 0) return null;
  const falls = p.in === 'drop' && p.use !== 'tickets';
  const drop = falls ? clamp(u / 0.14) : 1;
  const bounce = falls && u > 0.14 ? Math.sin((u - 0.14) * 22) * Math.exp(-(u - 0.14) * 9) * 0.07 : 0;
  const lift = (1 - drop * drop) * -900 - gone * 70;
  return (
    <g opacity={1 - gone} style={gone ? {filter: `blur(${gone * 5}px) brightness(${1 + gone * 1.2})`} : undefined}
      transform={`translate(${m.x} ${m.y + lift}) rotate(${m.rot}) scale(${m.scale * (1 + bounce)} ${m.scale * (1 - bounce)})`}>
      {p.use === 'note'
        ? <Note lines={p.lines} hand={p.hand} plain={p.plain} write={p.write ? clamp((t - p.write.t) / p.write.dur) : 1} string={p.string && [(p.string[0] - m.x) / m.scale, (p.string[1] - m.y) / m.scale]} angle={p.flat ? 0 : swing(t + 2, [{t: 2, amp: p.in ? 7 : 4}], 1.3)} />
        : drawProp(p, t)}
    </g>
  );
};

/** Dark at the edges of frame, warm in the middle. Lobby and close-ups. */
const Gloom: React.FC<{warm?: boolean; k?: number}> = ({warm, k = 1}) => (
  <g opacity={k} style={{mixBlendMode: 'multiply'}}>
    <defs>
      <radialGradient id="gloom" gradientUnits="userSpaceOnUse" cx={470} cy={760} r={1060}>
        <stop offset="0" stopColor="#fff8ea" /><stop offset=".4" stopColor={warm ? '#ffe9c2' : '#f2e2cf'} />
        <stop offset=".72" stopColor={warm ? '#a9a2bd' : '#8f98c6'} /><stop offset="1" stopColor="#3f4a86" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#gloom)" />
  </g>
);

/** Between a shot's content and its tags, so tags stay lit when the lights go out. */
const Dark: React.FC<{k: number}> = ({k}) => k > 0.01 ? <rect x={-2000} y={-2000} width={6000} height={6000} fill="#04071a" opacity={k} /> : null;

const Shot: React.FC<{shot: TimedShot; t: number; clock: number; frame: number; fps: number}> = ({shot, t: real, clock, frame, fps}) => {
  const frozen = shot.freezeAt !== undefined && real > shot.freezeAt;
  const t = frozen ? shot.freezeAt : real;
  const world = frozen ? clock - (real - t) : clock;
  const actors: Actor[] = shot.actors ?? [];
  const lamp = 1.3 * Math.sin(world * 1.5 + 1);
  const tags = actors.map((a) => <Tag key={a.who} a={a} shot={shot} t={t} frame={frozen ? Math.round(t * fps) : frame} fps={fps} />);
  const items = (layer: 'item' | 'note' | 'back') => (shot.props ?? []).map((p: any, i: number) => <Prop key={i} p={p} shot={shot} t={t} layer={layer} />);
  const dell = actors.find((a) => a.who === 'dell');

  const dark = 1 - glowAt(shot.lights, t, 1);
  const people = actors.filter((a) => a.who !== 'dell' && a.who !== 'none');
  const draw = (list: Actor[]) => list.map((a) => <LobbyPerson key={a.who + (a.key ?? '')} a={a} shot={shot} t={t} clock={world} />);

  let content: React.ReactNode;
  if (shot.set === 'counter') {
    const d = dell && useActor(dell, shot, t);
    content = (
      <>
        <Layer depth={0.72}><Wall /><Window t={world} /><Shelves bare={shot.bare} noMug={episodeFlags.noMug} /><Sign /></Layer>
        <Layer depth={1}>
          {draw(people.filter((a) => a.behind))}
          {d && <g transform={place(d.at)}><DellBody id="dell" pose={d.pose} expression={d.expression} t={world} blinks={blinksFor('dell', world + 1)} /></g>}
          {draw(people.filter((a) => !a.behind))}
          {items('back')}
          <Counter />
          {d && <g transform={place(d.at)}><DellArms pose={d.pose} holdR={now(dell.holdR, t) === 'plug' && <Plug />} inL={held(now(dell.holdL, t), world)} inR={held(now(dell.holdR, t), world)} /></g>}
          {items('item')}
        </Layer>
        <Layer depth={0.86}><Lamp angle={lamp} /></Layer>
        <Layer depth={1}><Light angle={lamp} /></Layer><Dark k={dark} /><Layer depth={1}>{items('note')}{tags}</Layer>
      </>
    );
  } else if (shot.set === 'lobby') {
    const sign = signAt(t, shot.signOff);
    const board = (shot.board ?? []).reduce((o: string, k: any) => (t >= k.t ? k.use : o), 'ON TIME');
    const dawn = glowAt(shot.dawn, t, 0);
    const watcher = shot.watcher && <g transform="translate(2268 610) scale(.4)" style={{filter: 'brightness(.62)'}}><Person id="watcher" who="graycoat" pose={poses.rest} expression={expressions.blank} t={0} blinks={[]} /></g>;
    content = (
      <>
        <Layer depth={1}>
          <LobbyBack t={world} u={t} door={doorAt(t, shot.door)} sign={sign} look={{clock: shot.clock, board, boardTitle: shot.boardTitle, dawn, watcher, staff: glowAt(shot.staff, t, 0)}} />
          {items('back')}
          {draw(actors.filter((a) => a.who !== 'none'))}
          {shot.avalanche && <Avalanche u={t - shot.avalanche.t} x={shot.avalanche.x} t={world} />}
          {shot.counter && <CounterEdge />}
          {items('item')}
        </Layer>
        <Gloom k={1 - dawn * 0.75} /><Dark k={dark} />
        <Layer depth={1}>
          <BoardGlow on={sign * (1 - dark)} text={board} />
          {items('note')}
          {tags}
          {actors.map((a, i) => a.holdL === 'ring' && a.glint !== undefined && (
            <g key={a.who} transform={`translate(${a.x - 128} ${a.y + 184})`}><Glint u={t - a.glint} /></g>
          ))}
        </Layer>
      </>
    );
  } else if (shot.set === 'tabletop') {
    content = <><Layer depth={1}><Tabletop bare={shot.bare} noMug={episodeFlags.noMug} />{items('item')}</Layer><Gloom warm /><Dark k={dark} /><Layer depth={1}>{items('note')}</Layer></>;
  } else if (shot.set === 'wall' || shot.set === 'door') {
    content = <><Layer depth={0.8}>{shot.set === 'wall' ? <Wall /> : <g><rect x={-800} y={-800} width={2800} height={3600} fill="#a8553f" /><path d="M-800 300 H2000 M-800 1400 H2000" stroke="#8f4634" strokeWidth={30} /><rect x={820} y={-800} width={700} height={3600} fill="#6b4233" /></g>}</Layer><Layer depth={1}>{items('back')}{items('item')}</Layer><Gloom warm /><Dark k={dark} /><Layer depth={1}>{items('note')}</Layer></>;
  } else if (shot.set === 'mirror' && dell) {
    const {pose, expression, at} = useActor(dell, shot, t);
    content = (
      <>
        <Layer depth={1}>
          <Mirror t={world} dawn={glowAt(shot.dawn, t, 0)}>
            <g transform={`${place(at)} scale(-1 1)`}>
              <DellBody id="dell" pose={pose} expression={expression} t={world} blinks={blinksFor('dell', world + 1)} />
              <DellArms pose={pose} />
            </g>
          </Mirror>
          <MirrorFrame />{items('item')}
        </Layer>
        <Gloom />
        <Layer depth={1}>{tags}</Layer>
      </>
    );
  } else if (shot.set === 'backroom') {
    content = <><Layer depth={1}><Backroom t={world} heat={glowAt(shot.heat, t, 1)} fumes={glowAt(shot.fumes, t, 1)} />{draw(actors)}{items('item')}</Layer><Gloom /><Layer depth={1}>{items('note')}{tags}</Layer></>;
  } else if (shot.set === 'lane') {
    const bus = shot.bus && moved({x: shot.bus.x, y: 0, keys: shot.bus.keys}, t).x;
    const passing = shot.bus && <Bus x={bus} t={world} people={shot.bus.people} door={glowAt(shot.bus.door, t, 0)} />;
    const lit = 1 - dark;
    const watcher = shot.dellInside && <g transform="translate(750 700) scale(.42)"><DellBody id="dellwin" pose={resolveCues(shot.dellInside.poses, poses, t)} expression={resolveCues(shot.dellInside.expressions, expressions, t)} t={world} blinks={[]} /><DellArms pose={resolveCues(shot.dellInside.poses, poses, t)} /></g>;
    content = (
      <>
        <Layer depth={1}>
          <LaneBack t={world} lit={lit} dawn={glowAt(shot.dawn, t, 0)} watcher={watcher} />
          {draw(actors.filter((a) => a.farSide))}
          {passing && <g transform={`translate(0 ${ROAD})`}>{passing}</g>}
          {items('item')}
          {draw(actors.filter((a) => !a.farSide && a.who !== 'none'))}
          <LaneSnow t={world} />
        </Layer>
        <Gloom /><Dark k={dark * 0.9} />
        <Layer depth={1}>{shot.bus && !shot.bus.parked && <Headlights x={bus} />}{shot.bus?.parked && <Headlights x={bus} k={0.4} />}{items('note')}{tags}</Layer>
      </>
    );
  } else if (shot.set === 'bus') {
    content = <><Layer depth={1}><BusInside t={world} moving={shot.moving ?? 0} slots={[0, 1, 2].map((r) => draw(actors.filter((a) => a.row === r)))} />{draw(actors.filter((a) => a.row === undefined))}{items('item')}</Layer><Gloom warm /><Layer depth={1}>{items('note')}{tags}</Layer></>;
  } else if (shot.set === 'road') {
    const blink = (on: number) => (on > 0.5 && (world * 1.6) % 1 < 0.55 ? 1 : 0);
    const sig = (shot.signal ?? []).reduce((o: string, k: any) => (t >= k.t ? k.use : o), 'none');
    const alt = Math.floor(t * 1.6) % 2;
    content = <><Layer depth={1}><Road t={world} near={glowAt(shot.near, t, 0)} left={sig === 'both' ? (alt ? 0 : 1) : blink(sig === 'left' ? 1 : 0)} right={sig === 'both' ? alt : blink(sig === 'right' ? 1 : 0)} />{items('item')}</Layer></>;
  } else if (shot.set === 'rearview') {
    content = <><Layer depth={1}><RearView t={world}>{draw(actors.filter((a) => a.who !== 'none'))}</RearView></Layer><Gloom warm /><Layer depth={1}>{tags}</Layer></>;
  } else if (shot.set === 'tagroom') {
    content = <><Layer depth={0.6}><TagRoomBack t={world} /></Layer><Layer depth={1}>{draw(actors.filter((a) => !a.front))}<Desk />{items('item')}{draw(actors.filter((a) => a.front))}</Layer><Layer depth={1}><TagRoomFront t={world} /></Layer><Layer depth={1}>{items('note')}{tags}</Layer></>;
  } else if (shot.set === 'watch') {
    content = <><Layer depth={1}><WatchPlay t={world} scene={shot.scene}>{draw(actors.filter((a) => a.who !== 'none'))}</WatchPlay></Layer><Layer depth={1}>{tags}</Layer></>;
  } else if (shot.set === 'void') {
    content = <><rect x={-200} y={-200} width={1500} height={2400} fill="#0b1026" /><circle cx={459} cy={700} r={760} fill="#1d2a5a" style={{filter: 'blur(120px)'}} /><Layer depth={1}>{items('item')}{tags}{items('note')}</Layer></>;
  } else if (shot.set === 'bridge') {
    content = <><Layer depth={1}><RiverBridge t={world} ice={ease(t / 1.6)} />{items('item')}</Layer><Gloom /></>;
  } else if (shot.set === 'split') {
    content = null;
  } else throw new Error(`Shot ${shot.id}: unknown set "${shot.set}"`);

  if (shot.set === 'split') {
    const half = (s: any, dy: number) => <g transform={`translate(0 ${dy})`}><Shot shot={{...shot, ...s, id: shot.id, choice: undefined, banner: undefined}} t={real} clock={clock} frame={frame} fps={fps} /></g>;
    return (
      <>
        <clipPath id="top"><path d="M0 0 H1080 V700 L0 780Z" /></clipPath><clipPath id="bot"><path d="M0 780 L1080 700 V1920 H0Z" /></clipPath>
        <g clipPath="url(#top)">{half(shot.top, -410)}</g><g clipPath="url(#bot)">{half(shot.bottom, 270)}</g>
        <path d="M-10 768 L1090 688 L1090 712 L-10 792Z" fill="#ffcb45" style={{filter: 'drop-shadow(-4px 10px 8px rgba(8,10,30,.6))'}} />
      </>
    );
  }

  return (
    <>
      <Camera keys={shot.camera} t={real}>
        <g style={frozen ? {filter: `saturate(${lerp(1, 0.3, ease((real - t) / 0.25))}) brightness(${lerp(1, 0.72, ease((real - t) / 0.25))})`} : undefined}>{content}</g>
      </Camera>
      {frozen && real - t < 0.12 && <rect width={1080} height={1920} fill="#fff" opacity={0.7 * (1 - (real - t) / 0.12)} />}
      {shot.choice && <Choice c={shot.choice} second={shot.choice.second.at} t={real} />}
      {shot.banner && <Banner text={shot.banner.text} u={t - shot.banner.at} y={shot.banner.y} />}
    </>
  );
};

/** Set once per episode file: noMug takes Walt's mug off the shelf when the story has it elsewhere. */
const episodeFlags = {noMug: false};

/** cover: text for a still cover. Hides captions and end cards. */
export const Episode: React.FC<{episode: any; voice: VoiceBook; showSafeZones: boolean; cover?: string}> = ({episode, voice, showSafeZones, cover}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const timeline = React.useMemo(() => buildTimeline(episode, voice, fps), [episode, voice, fps]);
  episodeFlags.noMug = !!episode.noMug;
  const clock = frame / fps;
  const found = [...timeline.shots].reverse().find((s) => clock >= s.from - 1e-6)!;
  const shot = cover ? {...found, banner: undefined, choice: undefined} : found;
  const t = clock - shot.from;
  return (
    <AbsoluteFill style={{backgroundColor: '#141d3f'}}>
      <Audio src={staticFile(`${episode.id}.wav`)} />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <PaperDefs />
        <Shot key={shot.id} shot={shot} t={t} clock={clock} frame={Math.round(t * fps)} fps={fps} />
        {cover && <Banner text={cover} u={9} />}
        {showSafeZones && <SafeZones />}
      </svg>
      {!cover && <Captions lines={shot.lines} t={t} y={shot.captionY ?? CAPTION_Y} />}
    </AbsoluteFill>
  );
};
