# Lost & Found

A small paper-cutout animation studio (TypeScript, Remotion, FFmpeg) for a vertical series. It is
separate from the game in the rest of this repository.

Status: **Phase 1, style test.**

```bash
npm install
npm run assets             # regenerate paper grain and sound
npm run studio             # preview in the browser
npm run render:style-test  # out/style-test.mp4
npm run check-stills -- out/style-test.mp4 0.5   # stills, with app-button areas shaded
```

| Path | What it is |
|---|---|
| `episodes/*.json` | Timing data: camera, poses, expressions, blinks, tag changes |
| `src/lib` | Paper pieces, camera with depth, easing, split-flap timing |
| `src/puppet` | Dell's rig, plus named poses and expressions in `dell.presets.ts` |
| `src/props` | Luggage tag and its flip number |
| `src/scenes` | The station set, the style test, the expression sheet |
| `scripts` | Paper, sound and review-still generators |
