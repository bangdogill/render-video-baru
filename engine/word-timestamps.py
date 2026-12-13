#!/usr/bin/env python3
"""Timestamp kata-per-kata dari VO dengan faster-whisper (CPU, offline).
Pemakaian: python engine/word-timestamps.py vo.wav words.json [bahasa] [model]
Teks caption diambil dari naskah bila jumlah katanya sama dengan hasil ASR;
timestamp selalu dari ASR supaya subtitle sinkron suara.
"""
import json, sys
from faster_whisper import WhisperModel

vo, out = sys.argv[1], sys.argv[2]
lang = sys.argv[3] if len(sys.argv) > 3 else "en"
size = sys.argv[4] if len(sys.argv) > 4 else "tiny"
script = sys.argv[5] if len(sys.argv) > 5 else ""

model = WhisperModel(size, device="cpu", compute_type="int8")
segments, _ = model.transcribe(vo, language=lang, word_timestamps=True,
                               vad_filter=True,
                               vad_parameters=dict(min_silence_duration_ms=500))
words = []
for seg in segments:
    for w in seg.words or []:
        words.append({"word": w.word.strip(), "start": round(w.start, 3),
                      "end": round(w.end, 3)})
if script:
    script_words = script.split()
    if len(script_words) == len(words):
        for item, text in zip(words, script_words):
            item["word"] = text
    else:
        print(f"jumlah kata naskah {len(script_words)} != ASR {len(words)}, pakai teks ASR")
with open(out, "w") as f:
    json.dump(words, f, indent=1)
print(f"{len(words)} kata -> {out}")
