# Voices (approved, locked)

Every line in every episode is performed from a saved master clip in `episodes/voices/`. A locked clip has a checksum in `voices.json`: if it changes, recording stops. Engine: Qwen3-TTS 1.7B Base, run locally, Apache 2.0. Settings live in `episodes/cast.json`.

| Character | Voice name | Speed | Status |
|---|---|---|---|
| Dell | `dell` (take E1) | 0.90 | Approved, locked |
| Mom | `mom` | 1.00 | Approved, locked |
| The girl | `girl` | 1.00 | Approved, locked (no lines yet) |
| June | `june` | 1.00 | Approved, locked |
| Walt | `walt` | 1.00 | Approved, locked |
| The Man in the Gray Coat | `graycoat` | 0.94 | Approved, locked (slowed 6% in episodes) |
| Vera, Hank, Theo | `vera`, `hank`, `theo` | 1.00 | Locked under "all current voices" |
| Otis (Ep 3), Cal (Ep 7), Nora (Ep 9) | `otis`, `cal`, `nora` | 1.00 | New, one episode each. **Not yet heard by you** |

Take seeds: each line starts at seed 100 and moves up one per retry, at most four tries, until the words are right and the take is not breathy. The written direction for each voice is in `voices.json`.

**Dell's delivery:** tired, dry, funny. He underreacts. He never explains a joke.
