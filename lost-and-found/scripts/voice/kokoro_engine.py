"""Reads JSON lines {out, text, voice, speed} on stdin, writes WAVs, prints JSON lines {out, words}.

Word times come from the model's own phoneme durations, so captions follow the speech exactly.
"""
import json
import pathlib
import sys

import numpy as np
import onnxruntime as ort
import soundfile as sf
from misaki import en

ROOT = pathlib.Path(__file__).resolve().parents[2] / "models" / "kokoro"
RATE = 24000
HOP = 600  # samples per duration unit

vocab = json.loads((ROOT / "tokenizer.json").read_text())["model"]["vocab"]
session = ort.InferenceSession(str(ROOT / "model.onnx"))
g2p = en.G2P(trf=False, british=False, fallback=None)


def speak(text, voice, speed):
    _, tokens = g2p(text)
    ids, owner = [0], [None]
    for i, tok in enumerate(tokens):
        ph = (tok.phonemes or "").replace("❓", "")
        if tok.phonemes is None:
            raise SystemExit(f'No pronunciation for "{tok.text}" in: {text}')
        for c in ph + tok.whitespace:
            if c in vocab:
                ids.append(vocab[c])
                owner.append(i if c != " " else None)
    ids.append(0)
    owner.append(None)
    pack = np.fromfile(ROOT / "voices" / f"{voice}.bin", dtype=np.float32).reshape(-1, 1, 256)
    wave, dur = session.run(None, {
        "input_ids": np.array([ids], dtype=np.int64),
        "style": pack[len(ids) - 2],
        "speed": np.array([speed], dtype=np.float32),
    })
    wave, ends = wave[0], np.cumsum(dur[0]) * HOP / RATE
    starts = np.concatenate([[0], ends[:-1]])
    words = []
    glue = False
    for i, tok in enumerate(tokens):
        at = [k for k, o in enumerate(owner) if o == i]
        spoken = any(c.isalnum() for c in tok.text)
        if spoken and at and not glue:
            words.append({"w": tok.text, "start": float(starts[at[0]]), "end": float(ends[at[-1]])})
        elif words:
            words[-1]["w"] += tok.text
            if spoken and at:
                words[-1]["end"] = float(ends[at[-1]])
        glue = not tok.whitespace
    # Trim silence, leaving a little air.
    loud = np.flatnonzero(np.abs(wave) > 0.012)
    a, b = max(0, loud[0] - 720), min(len(wave), loud[-1] + 1900)
    wave = wave[a:b]
    off = a / RATE
    for w in words:
        w["start"], w["end"] = round(max(0, w["start"] - off), 3), round(min(len(wave) / RATE, w["end"] - off), 3)
    return wave * (0.8 / np.abs(wave).max()), words


for row in sys.stdin:
    job = json.loads(row)
    wave, words = speak(job["text"], job["voice"], job["speed"])
    sf.write(job["out"], wave, RATE, subtype="PCM_16")
    print(json.dumps({"out": job["out"], "words": words}), flush=True)
