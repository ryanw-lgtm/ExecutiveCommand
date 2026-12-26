# Lost & Found

A small paper-cutout animation studio (TypeScript, Remotion, FFmpeg) for a vertical series. It is
separate from the game in the rest of this repository.

Start with `MORNING.md` for what's finished. `MASTER_PROMPT.md` is the brief, `CONTINUITY.md` the rules and numbers.

```bash
npm install
scripts/voice/setup-qwen.sh             # once: local voices, about 11 GB
node scripts/make-voices.ts s1e01       # record lines that changed
node scripts/build-episodes.ts          # check and compile every episode
node scripts/stills.ts S1E01 every 3    # quick look, no render
scripts/render.sh s1e01 final           # out/final/s1e01.mp4, 1080x1920, with checks
scripts/render.sh s1e04 rough           # out/rough/s1e04.mp4, 540x960
npm run studio                          # preview in the browser
```

| Path | What it is |
|---|---|
| `scripts/s1e01.md` | The script. The only place spoken words are written |
| `episodes/s1e01.ts` | The shot list: sets, poses, camera, tag changes, props, sounds |
| `episodes/generated/` | Built from the two above. Don't edit |
| `episodes/cast.json`, `episodes/voices/` | Which voice each character uses |
| `src/puppet`, `src/props`, `src/scenes` | Characters, objects, sets |
| `scripts/sfx.ts`, `scripts/music.ts` | Every sound and the score |

Times in a shot list are seconds from the start of the shot, or pinned to speech: `'s11a:jumped'` is when that word
starts, `'s11a.end+0.2'` is just after the line, `'end-0.5'` is before the cut. Change a line and everything moves with it.

## Changing voices

Set a character's engine in `episodes/cast.json`. `"engine": "recording"` uses your files from `recordings/`. A paid voice
needs one new function in `scripts/voice/engines.ts`.
