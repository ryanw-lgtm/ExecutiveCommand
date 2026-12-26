#!/usr/bin/env bash
# Installs the acted voice engine (Qwen3-TTS, Apache-2.0) and the word timer (faster-whisper, MIT). About 11 GB.
set -euo pipefail
cd "$(dirname "$0")/../.."
[ -d .venv-qwen ] || uv venv -q --python 3.12 .venv-qwen
uv pip install -q --python .venv-qwen/bin/python qwen-tts faster-whisper 'av<14'
fetch() { # repo revision folder
  curl -fsSL "https://huggingface.co/api/models/$1/tree/$2?recursive=true" |
    python3 -c "import json,sys;[print(f['path']) for f in json.load(sys.stdin) if f['type']=='file']" | while read -r f; do
    mkdir -p "models/qwen/$3/$(dirname "$f")"
    [ -s "models/qwen/$3/$f" ] || curl -fsSL "https://huggingface.co/$1/resolve/$2/$f" -o "models/qwen/$3/$f"
  done
}
fetch Qwen/Qwen3-TTS-12Hz-1.7B-Base fd4b254389122332181a7c3db7f27e918eec64e3 base
# Only needed to create new character voices.
[ "${1:-}" = "--design" ] && fetch Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign 5ecdb67327fd37bb2e042aab12ff7391903235d3 design || true
