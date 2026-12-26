"""Same contract as kokoro_engine.py, for voices saved in episodes/voices.

Every line is performed up to four times until speech recognition hears the right words and the take is not breathy.
"""
import contextlib
import hashlib
import json
import pathlib
import sys

import numpy as np
import soundfile as sf

with contextlib.redirect_stdout(sys.stderr):
    import torch
    from faster_whisper import WhisperModel
    from qwen_tts import Qwen3TTSModel

from takes import air, pace, trim, words_of

ROOT = pathlib.Path(__file__).resolve().parents[2]
VOICES = ROOT / "episodes" / "voices"
TAKES = 4


with contextlib.redirect_stdout(sys.stderr):
    torch.set_num_threads(4)
    model = Qwen3TTSModel.from_pretrained(str(ROOT / "models/qwen/base"), device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
    ear = WhisperModel("base.en", compute_type="int8")
book = json.loads((VOICES / "voices.json").read_text())
prompts = {}

for row in sys.stdin:
    job = json.loads(row)
    with contextlib.redirect_stdout(sys.stderr):
        v = job["voice"]
        if v not in prompts:
            lock = book[v].get("locked")
            if lock and hashlib.sha256((VOICES / book[v]["file"]).read_bytes()).hexdigest() != lock:
                raise SystemExit(f'{v} is a locked voice, but its master clip has changed. Restore episodes/voices/{book[v]["file"]} from git.')
            prompts[v] = model.create_voice_clone_prompt(ref_audio=str(VOICES / book[v]["file"]), ref_text=book[v]["text"])
        best = None
        for take in range(TAKES):
            torch.manual_seed(100 + take)
            say = job.get("say") or job["text"]
            wavs, sr = model.generate_voice_clone(text=say, language="English", voice_clone_prompt=prompts[v], max_new_tokens=40 + 9 * len(say.split()))
            x = pace(trim(np.asarray(wavs[0], dtype=np.float32), sr), sr, job.get("speed", 1))
            sf.write(job["out"], x, sr, subtype="PCM_16")
            heard = [w for s in ear.transcribe(job["out"], word_timestamps=True)[0] for w in s.words]
            words, match = words_of(heard, job["text"], len(x) / sr)
            a = air(x, sr)
            score = match * 3 - max(0, a - 0.12)
            if best is None or score > best[0]:
                best = (score, x, words, match, a, " ".join(w.word.strip() for w in heard))
            if match > 0.97 and a < 0.2:
                break
        _, x, words, match, a, heard = best
        sf.write(job["out"], x, sr, subtype="PCM_16")
        print(f'{job["id"]}: {take + 1} takes, match {match:.2f}, air {a:.0%}, {len(x) / sr:.1f}s, heard "{heard}"', file=sys.stderr, flush=True)
    print(json.dumps({"out": job["out"], "words": words}), flush=True)
