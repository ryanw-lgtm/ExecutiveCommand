"""Creates a master clip for every character in episodes/voices/voices.json that does not have one yet.

That clip is the character's voice from then on: every line in every episode is performed from it.
An approved voice carries a "locked" checksum and cannot be replaced by accident.
To redo one, remove its lock, change its direction and delete its .wav.
"""
import contextlib
import json
import pathlib
import sys

import numpy as np
import soundfile as sf
import torch
from faster_whisper import WhisperModel
from qwen_tts import Qwen3TTSModel

from takes import air, trim, words_of

ROOT = pathlib.Path(__file__).resolve().parents[2]
VOICES = ROOT / "episodes" / "voices"
book = json.loads((VOICES / "voices.json").read_text())
missing = [k for k, v in book.items() if v.get("locked") and not (VOICES / v["file"]).exists()]
if missing:
    raise SystemExit(f"Locked voices are missing their master clips, restore them from git: {', '.join(missing)}")
todo = [k for k, v in book.items() if not (VOICES / v["file"]).exists() and (len(sys.argv) < 2 or k in sys.argv[1:])]
torch.set_num_threads(4)
model = Qwen3TTSModel.from_pretrained(str(ROOT / "models/qwen/design"), device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
ear = WhisperModel("base.en", compute_type="int8")
for k in todo:
    v, best = book[k], None
    for take in range(3):
        torch.manual_seed(7 + take)
        wavs, sr = model.generate_voice_design(text=v["text"], instruct=v["direction"], language="English", max_new_tokens=60 + 9 * len(v["text"].split()))
        x = trim(np.asarray(wavs[0], dtype=np.float32), sr)
        tmp = VOICES / f"{k}.take.wav"
        sf.write(tmp, x, sr, subtype="PCM_16")
        heard = [w for s in ear.transcribe(str(tmp), word_timestamps=True)[0] for w in s.words]
        tmp.unlink()
        _, match = words_of(heard, v["text"], len(x) / sr)
        a = air(x, sr)
        score = match * 3 - max(0, a - 0.12)
        if best is None or score > best[0]:
            best = (score, x, match, a, " ".join(w.word.strip() for w in heard))
        if match > 0.95 and a < 0.2:
            break
    _, x, match, a, heard = best
    sf.write(VOICES / v["file"], x, sr, subtype="PCM_16")
    print(f'{k}: {take + 1} takes, match {match:.2f}, air {a:.0%}, {len(x) / sr:.1f}s, heard "{heard}"', flush=True)
