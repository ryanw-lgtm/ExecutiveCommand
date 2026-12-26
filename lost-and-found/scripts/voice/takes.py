"""Checks and clean-up shared by the voice engine and the voice designer."""
import difflib
import re
import subprocess

import numpy as np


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


SAME = {"canceled": "cancelled", ",000": "thousand", "000": "thousand"}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def spell(n):
    if n >= 1000:
        return spell(n // 1000) + "thousand" + (spell(n % 1000) if n % 1000 else "")
    if n >= 100:
        return spell(n // 100) + "hundred" + (spell(n % 100) if n % 100 else "")
    return ONES[n] if n < 20 else TENS[n // 10] + (ONES[n % 10] if n % 10 else "")


def clean(word):
    """Letters only, with numbers spelled out, so 14 and fourteen are the same word."""
    word = re.sub(r"(?<=\d),(?=\d{3})", "", word.lower())
    word = re.sub(r"\d+", lambda m: spell(int(m.group())), word)
    return re.sub(r"[^a-z]", "", word)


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
