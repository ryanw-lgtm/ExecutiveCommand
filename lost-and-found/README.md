# Lost & Found

A small paper-cutout animation studio (TypeScript, Remotion, FFmpeg) for a vertical series. It is
separate from the game in the rest of this repository.

Status: **Phase 2, Episode 1 animatic.**

```bash
npm install
npm run assets             # regenerate paper grain and style test sound
scripts/voice/setup.sh     # once: install the plain local voices (about 700 MB)
scripts/voice/setup-qwen.sh  # once: install the acted local voices, used by Dell (about 11 GB)
npm run stills             # quick look: a still every 3 seconds, no full render
npm run render:animatic    # voices, sound mix, then out/s1e01-animatic.mp4 at 720x1280
npm run studio             # preview in the browser
npm run render:style-test  # out/style-test.mp4
npm run check-stills -- out/style-test.mp4 0.5   # stills, with app-button areas shaded
```

| Path | What it is |
|---|---|
| `episodes/s1e01.json` | The whole episode: shots, dialogue, poses, camera, tag changes, sounds |
| `episodes/cast.json` | Which voice each character uses |
| `episodes/voices/` | Designed voices, with the direction that made them |
| `recordings/` | Your own voice takes, named by line, such as `s01a.wav` |
| `src/lib` | Paper pieces, camera with depth, easing, split-flap timing |
| `src/puppet` | Dell's rig, everyone else in `designs.tsx`, shared poses and expressions in `poses.ts` |
| `src/props` | Luggage tag and its flip number |
| `src/scenes` | Sets, the episode player, on-screen text |
| `scripts` | Voices, sound effects, mix, review stills |

## Timing

Times in an episode file are seconds from the start of the shot, or are pinned to speech: `"s11a:jumped"` is when that
word starts, `"s11a.end+0.2"` is just after the line, `"end-0.5"` is before the cut. Change a voice and the cuts, camera,
captions and sounds all move with it.

## Changing voices

Set a character's engine in `episodes/cast.json`. `"engine": "recording"` uses your files from `recordings/`. A paid voice
needs one new function in `scripts/voice/engines.ts`.
