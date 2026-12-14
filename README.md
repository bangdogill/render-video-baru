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

## Pengaturan camera views
Kamera tiap proyek diatur di `projects/<nama>/camera.json`, bukan angka yang
nempel di kode scene. Isinya daftar shot; scene membacanya lewat
`engine/camera-views.js` (`loadCameraViews()` + `applyCameraViews(camera, shots, t)`
di dalam `__setTime`).

```json
{ "shots": [
  { "name": "wide-pembuka", "start": 0, "end": 2.2,
    "position": { "from": [-7, 8, 20], "to": [-5.5, 7.5, 19] },
    "target":   { "from": [1.5, 1.8, -1], "to": [1.2, 1.8, -0.8] },
    "fov": 50, "easing": "smooth" }
] }
```

- `name` — nama view (mis. wide-pembuka, medium-mandor, close-sinyal,
  low-tracking, over-shoulder-mesin, diagram, wide-payoff).
- `start`/`end` — detik shot mulai dan selesai. Shot aktif = shot terakhir
  yang `start`-nya sudah lewat; potongan antar-shot adalah cut keras.
- `kataMulai` — frasa kata pertama shot itu di narasi (mis.
  `"In the material yard"`), atau `kalimat` — kalimat narasi penuh shot itu.
  **Sinkron narasi (wajib untuk shot yang menunjuk kalimat):** bila shot
  punya penanda dan `out/words.json` hasil faster-whisper sudah ada,
  `engine/camera-views.js` menghitung `start`/`end` dari timestamp kata
  penanda itu sebelum capture — shot pindah tepat saat narasi pindah
  kalimat, shot berpenanda terakhir berjalan sampai kata terakhir + 0,4 dtk.
  Penanda dicari berurutan, jadi frasa mirip tidak tertukar. `start`/`end`
  tertulis hanya cadangan bila words.json belum ada atau penanda tidak
  ketemu (engine memberi peringatan di log). Jangan mengira-kira waktu shot
  dari jumlah kata: tempo VO nyata selalu meleset dari perkiraan.
- `position.from/to` — posisi kamera [x, y, z] awal dan akhir shot
  (`to` boleh dihilangkan untuk kamera diam).
- `target.from/to` — titik yang dilihat kamera [x, y, z] awal dan akhir.
- `fov` — sudut pandang vertikal; angka tetap atau `[awal, akhir]` untuk zoom.
- `easing` — `linear`, `smooth` (default), `easeIn`, `easeOut`, `easeInOut`.

Patokan framing: hero >= 25% tinggi frame di beat akting, langit <= 35%.

## Standar font & layout overlay (settingan Hendra, 14 Des 2026)
Semua proyek memakai `engine/overlay.css`:
`<link rel="stylesheet" href="../../engine/overlay.css">` di `index.html`,
dan scene menunggu `await document.fonts.ready` sebelum `window.__ready`.
Font dari Google Fonts (lisensi aman), dimuat saat render:
- Badge channel: Bitter medium (500, tidak bold), 28px, oranye, di atas kanan.
- Kicker: Bitter, 30px, kuning, rata kiri.
- Judul: Roboto Slab, 35px, rata kiri.
- Subtitle: Josefin Slab, 56px, center, kata menyala kuning, background
  gradasi biru gelap transparan seperti header.
- Kredit CC: Josefin Slab, 15px, rata kanan bawah, tulisan persis
  "CC : aset 3D polyfork (4.0)".

## Tempo VO (settingan Hendra, 14 Des 2026)
Tempo bawaan Piper terasa ngebut, jadi standar sistem memakai
`length_scale` 1.3 (lebih besar = lebih lambat, tetap natural).
Atur per proyek lewat `"voLengthScale"` di `config.json` proyek —
`engine/make-vo.sh` membacanya otomatis dari config yang naskah `vo`-nya
sama persis dengan teks yang disuarakan. Bisa juga ditimpa manual:
argumen ke-3 `engine/make-vo.sh "teks" vo.wav 1.4` atau env
`VO_LENGTH_SCALE`. Durasi video mengikuti VO: `engine/capture.mjs`
mengukur `out/vo.wav` dan merender sepanjang VO + ekor 0,4 detik
(`config.duration` hanya cadangan bila belum ada VO), jadi VO yang
diperlambat tidak kepotong dan subtitle tetap sinkron karena
timestamp kata dibuat dari VO final.

## Kredit
Aset 3D: Polyfork (https://polyfork.dev), CC BY 4.0. Kredit wajib tampil
terbaca di frame (kanan bawah) dengan ukuran standar 15px — kecil, tapi
jangan dihilangkan.

## Pipeline lengkap
Naskah (`vo` di config.json) -> VO Inggris offline Piper
(`engine/make-vo.sh`, model en_US-lessac-medium diunduh saat render) ->
timestamp kata-per-kata faster-whisper (`engine/word-timestamps.py`,
model base CPU int8, teks dari naskah bila jumlah kata sama) ->
render frame three.js + overlay HTML header (kicker+judul+badge, 12% atas)
dan footer subtitle kata menyala kuning mengikuti VO (18% bawah) dengan
background gradasi biru gelap transparan sama seperti header
(`rgba(10,24,38,.72)` memudar ke 0, footer dari bawah),
timing dari words.json -> gabung VO + loudness -14 LUFS
(`engine/burn-subtitle.mjs`; `BURN_ASS=1` untuk bakar ASS karaoke alternatif).

Skill yang dipasang: local-piper-voiceover, local-faster-whisper-caption,
local-caption-srt-burn. VO Indonesia tidak dipasang.
