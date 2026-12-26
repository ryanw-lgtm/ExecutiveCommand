"""Same contract as kokoro_engine.py, for voices saved in episodes/voices.

Every line is performed up to four times until speech recognition hears the right words and the take is not breathy.
"""
import contextlib
import difflib
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

with contextlib.redirect_stdout(sys.stderr):
    import torch
    from faster_whisper import WhisperModel
    from qwen_tts import Qwen3TTSModel

ROOT = pathlib.Path(__file__).resolve().parents[2]
VOICES = ROOT / "episodes" / "voices"
TAKES = 4


def air(x, sr):
    """Share of the take that is quiet, unvoiced breath."""
    n, h = int(0.04 * sr), int(0.01 * sr)
    win = np.hanning(n)
    ref = np.correlate(win, win, "full")[n - 1:]
    peak = np.sqrt(np.convolve(x**2, np.ones(n) / n, "same")).max()
    lo, hi = int(sr / 200), int(sr / 65)
    count = total = 0
    for i in range(0, len(x) - n, h):
        e = np.sqrt((x[i:i + n] ** 2).mean()) / peak
        if e < 0.012:
            continue
        total += 1
        if e < 0.15:
            w = x[i:i + n] * win
            r = np.correlate(w, w, "full")[n - 1:]
            count += ((r / r[0]) / (ref / ref[0] + 1e-9))[lo:hi].max() < 0.5
    return count / max(1, total)


def trim(x, sr):
    """Cut leading and trailing breath, keep a little room, no clicks."""
    h = int(0.01 * sr)
    rms = np.sqrt(np.array([(x[i:i + h] ** 2).mean() for i in range(0, len(x) - h, h)]))
    loud = np.flatnonzero(rms > rms.max() * 0.07)
    a, b = max(0, loud[0] - 5) * h, min(len(x), (loud[-1] + 12) * h)
    x = x[a:b].copy()
    x[:h] *= np.linspace(0, 1, h)
    x[-6 * h:] *= np.linspace(1, 0, 6 * h)
    return x * (0.8 / np.abs(x).max())


def pace(x, sr, speed):
    """Slow down or speed up without changing the pitch."""
    if abs(speed - 1) < 0.01:
        return x
    raw = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={speed}", "-f", "f32le", "-"],
                         input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


# How recognition may spell a word that was said correctly.
SAME = {"canceled": "cancelled", "29,000": "twenty-nine thousand", "29": "twenty-nine", ",000": "thousand", "000": "thousand"}
clean = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def words_of(heard, text, dur):
    """Script words with times, matched letter by letter to what was heard. Returns (words, how well it matched)."""
    said, times = "", []
    for w in heard:
        raw = w.word.strip().lower()
        core = raw.strip(".,!?;:")
        c = clean(SAME.get(core, raw))
        if core == "two" and "too" in clean(text):
            c = "too"
        said += c
        times += [(w.start + (w.end - w.start) * i / len(c), w.start + (w.end - w.start) * (i + 1) / len(c)) for i in range(len(c))]
    script = text.split()
    want = "".join(clean(w) for w in script)
    m = difflib.SequenceMatcher(None, want, said, autojunk=False)
    at = {}
    for b in m.get_matching_blocks():
        for k in range(b.size):
            at[b.a + k] = times[b.b + k]
    out, p = [], 0
    for w in script:
        hit = [at[i] for i in range(p, p + len(clean(w))) if i in at]
        p += len(clean(w))
        out.append([w, hit[0][0] if hit else None, hit[-1][1] if hit else None])
    for i, w in enumerate(out):  # anything not heard sits between its neighbours
        if w[1] is None:
            w[1] = out[i - 1][2] if i else 0.0
            w[2] = next((o[1] for o in out[i + 1:] if o[1] is not None), dur)
    for a, b in zip(out, out[1:]):
        b[1] = max(b[1], a[1] + 0.03)
    return [{"w": w, "start": round(float(s), 3), "end": round(float(max(e, s + 0.05)), 3)} for w, s, e in out], m.ratio()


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
