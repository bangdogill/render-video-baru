#!/usr/bin/env bash
# VO Inggris offline dengan Piper. Model suara diunduh sekali saat render.
# Pemakaian: engine/make-vo.sh "teks VO" vo.wav [length_scale]
#
# Tempo VO diatur length_scale Piper: 1.0 = tempo bawaan (terasa ngebut),
# lebih besar = lebih lambat. Standar sistem 1.3 (perintah Hendra 14 Des 2026).
# Urutan pengaturan: argumen ke-3 > env VO_LENGTH_SCALE >
# "voLengthScale" di config.json proyek yang naskah "vo"-nya sama persis
# dengan teks ini > standar 1.3. Jadi tempo bisa diubah per proyek
# cukup lewat config.json, tanpa mengubah workflow.
set -euo pipefail
TEXT="$1"; OUT="${2:-out/vo.wav}"
LENGTH_SCALE="${3:-${VO_LENGTH_SCALE:-}}"
if [ -z "$LENGTH_SCALE" ]; then
  LENGTH_SCALE="$(VO_TEXT="$TEXT" python3 - <<'PY'
import glob, json, os
text = os.environ["VO_TEXT"]
for path in sorted(glob.glob("projects/*/config.json")):
    try:
        cfg = json.load(open(path))
    except Exception:
        continue
    if cfg.get("vo") == text and cfg.get("voLengthScale") is not None:
        print(cfg["voLengthScale"])
        break
else:
    print(1.3)
PY
)"
fi
VOICE_DIR="${VOICE_DIR:-.voices}"
MODEL="$VOICE_DIR/en_US-lessac-medium.onnx"
mkdir -p "$VOICE_DIR" "$(dirname "$OUT")"
BASE="https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium"
[ -f "$MODEL" ] || curl -fL --retry 3 "$BASE/en_US-lessac-medium.onnx" -o "$MODEL"
[ -f "$MODEL.json" ] || curl -fL --retry 3 "$BASE/en_US-lessac-medium.onnx.json" -o "$MODEL.json"
echo "tempo VO length_scale=$LENGTH_SCALE (1.0=bawaan, >1 lebih lambat)"
echo "$TEXT" | python3 -m piper --model "$MODEL" --length-scale "$LENGTH_SCALE" --output_file "$OUT"
echo "VO jadi: $OUT"
