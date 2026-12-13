# Render Video Baru

Sistem render video vertikal yang dibangun dari nol (13 Des 2026).
Bukan salinan repo lama: engine, workflow, dan proyek di sini ditulis segar.

## Cara kerja
1. Satu video = satu folder di `projects/<nama>/` berisi `index.html` (scene
   three.js) dan `config.json` (durasi, fps, ukuran, daftar aset).
2. `engine/fetch-assets.mjs` mengambil aset 3D per kebutuhan dari CDN
   Polyfork saat render berjalan. File GLB tidak disimpan di repo.
3. `engine/capture.mjs` membuka scene di Chromium headless (Playwright),
   memanggil `window.__setTime(t)` untuk tiap frame (deterministik),
   mengambil screenshot, lalu FFmpeg menggabungkannya jadi MP4 1080x1920.
4. GitHub Actions menjalankan semuanya dan mengunggah video sebagai artifact.

## Kontrak scene
Scene wajib menyediakan:
- `window.__ready = true` setelah semua aset termuat.
- `window.__setTime(t)` — mengatur seluruh keadaan visual pada detik `t`.

## Kredit
Aset 3D: Polyfork (https://polyfork.dev), CC BY 4.0.

## Pipeline lengkap
Naskah (`vo` di config.json) -> VO Inggris offline Piper
(`engine/make-vo.sh`, model en_US-lessac-medium diunduh saat render) ->
timestamp kata-per-kata faster-whisper (`engine/word-timestamps.py`,
model base CPU int8, teks dari naskah bila jumlah kata sama) ->
render frame three.js + overlay HTML header (kicker+judul+badge, 12% atas)
dan footer subtitle kotak gelap kata menyala mengikuti VO (18% bawah),
timing dari words.json -> gabung VO + loudness -14 LUFS
(`engine/burn-subtitle.mjs`; `BURN_ASS=1` untuk bakar ASS karaoke alternatif).

Skill yang dipasang: local-piper-voiceover, local-faster-whisper-caption,
local-caption-srt-burn. VO Indonesia tidak dipasang.
