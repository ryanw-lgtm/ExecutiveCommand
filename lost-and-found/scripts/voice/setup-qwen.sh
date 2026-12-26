#!/usr/bin/env bash
# Installs the acted voice engine (Qwen3-TTS, Apache-2.0) and the word timer (faster-whisper, MIT). About 11 GB.
set -euo pipefail
cd "$(dirname "$0")/../.."
[ -d .venv-qwen ] || uv venv -q --python 3.12 .venv-qwen
uv pip install -q --python .venv-qwen/bin/python qwen-tts faster-whisper 'av<14'
R=https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base/resolve/fd4b254389122332181a7c3db7f27e918eec64e3
API=https://huggingface.co/api/models/Qwen/Qwen3-TTS-12Hz-1.7B-Base/tree/fd4b254389122332181a7c3db7f27e918eec64e3?recursive=true
curl -fsSL "$API" | python3 -c "import json,sys;[print(f['path']) for f in json.load(sys.stdin) if f['type']=='file']" | while read -r f; do
  mkdir -p "models/qwen/base/$(dirname "$f")"
  [ -s "models/qwen/base/$f" ] || curl -fsSL "$R/$f" -o "models/qwen/base/$f"
done
