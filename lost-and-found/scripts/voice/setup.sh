#!/usr/bin/env bash
# Installs the free local voice engine (Kokoro 82M, Apache-2.0). About 700 MB, nothing leaves this machine afterwards.
set -euo pipefail
cd "$(dirname "$0")/../.."
[ -d .venv ] || uv venv -q --python 3.12 .venv
uv pip install -q --python .venv/bin/python -r scripts/voice/requirements.txt
# misaki pulls in torch for an optional model that is not used here, and the optional plugin breaks spaCy's start-up.
uv pip list --python .venv/bin/python 2>/dev/null | awk '{print $1}' | grep -iE '^(torch|nvidia|cuda|curated|spacy-curated|triton)' |
  xargs -r uv pip uninstall -q --python .venv/bin/python || true
R=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/dd4401a9add81ac692d20e240d22ec9dda82cc29
mkdir -p models/kokoro/voices
get() { [ -s "models/kokoro/$2" ] || curl -fsSL "$R/$1" -o "models/kokoro/$2"; }
get onnx/model.onnx model.onnx
get tokenizer.json tokenizer.json
for v in am_michael am_fenrir am_puck am_onyx bm_george af_heart af_bella af_sarah; do get "voices/$v.bin" "voices/$v.bin"; done
