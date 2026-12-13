#!/usr/bin/env bash
# VO Inggris offline dengan Piper. Model suara diunduh sekali saat render.
# Pemakaian: engine/make-vo.sh "teks VO" vo.wav
set -euo pipefail
TEXT="$1"; OUT="${2:-out/vo.wav}"
VOICE_DIR="${VOICE_DIR:-.voices}"
MODEL="$VOICE_DIR/en_US-lessac-medium.onnx"
mkdir -p "$VOICE_DIR" "$(dirname "$OUT")"
BASE="https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium"
[ -f "$MODEL" ] || curl -fL --retry 3 "$BASE/en_US-lessac-medium.onnx" -o "$MODEL"
[ -f "$MODEL.json" ] || curl -fL --retry 3 "$BASE/en_US-lessac-medium.onnx.json" -o "$MODEL.json"
echo "$TEXT" | python3 -m piper --model "$MODEL" --output_file "$OUT"
echo "VO jadi: $OUT"
