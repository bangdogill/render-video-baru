# Level 3 — Kamera (storyboard, ditulis sebelum scene)

Satu dunia: site konstruksi rapi. Alur tersusun satu arah, tidak loncat:
lokasi → orang → mesin kerja → detail alat → masuk struktur → peta.
Tiap shot satu fokus, objek fokus utuh di frame, kamera tidak menembus
apa pun. Jarak kamera dihitung engine/kamera.js dari bounding box fokus
(preset tabel Hendra), margin cukup supaya push_in pun objek tetap utuh.
Ritme ±3 detik/shot mengikuti kalimat VO (kataMulai → words.json).

Denah site (utara = -z): rangka baja barat-utara, galian + excavator +
truk timur-utara (zona eksklusi berpagar), kabin barat-selatan, material
timur-selatan, gerbang + mandor selatan-tengah, jalur pejalan hijau
selatan, hoarding + pohon latar di belakang.

| # | Shot | Preset | Fokus (utuh) | Tugas cerita | Gerak | Kalimat VO |
|---|------|--------|--------------|--------------|-------|------------|
| 1 | wide | wide 37°/FOV40 | seluruh site | kenalkan lokasi | push_in pelan | "Wide shows the whole construction site." |
| 2 | wide | wide 37°/FOV40 | rangka baja + scaffold | bangunan yang sedang naik | pull_out | "The steel frame rises on the west." |
| 3 | medium | medium 6°/FOV32 | mandor di gerbang | orang yang memimpin | push_in | "Medium puts you beside the foreman." |
| 4 | medium | medium 6°/FOV32 | excavator + loader | mesin kerja, zona aman | static | "The excavator digs beside the loader." |
| 5 | closeup | detail 27°/FOV30 | sign keselamatan + cone | satu benda, terbaca | push_in | "Detail reads one safety sign clearly." |
| 6 | closeup | detail 27°/FOV30 | truk molen utuh | satu kendaraan utuh | pull_out | "The mixer truck stands ready nearby." |
| 7 | inside | medium 6°/FOV50 (inside lebar) | dari dalam rangka ke luar | penonton di dalam struktur | push_in | "Inside the frame, the site opens." |
| 8 | inside | medium 6°/FOV55 (inside lebar) | dari pintu kabin ke site | penonton di dalam kabin | static | "From the cabin door, work continues." |
| 9 | map | top 88°/FOV30 | seluruh site dari atas | tata letak zona | pull_out | "Top view maps every work zone." |
| 10 | map | top 88°/FOV30 | zona galian berpagar | zona eksklusi terbaca | push_in | "The fenced dig zone stays clear." |

Cek masuk akal tiap shot sebelum serah: fokus utuh tidak terpotong,
tidak ada objek melayang/tembus, kamera tidak di dalam benda, orang
tidak dekat alat berat bekerja, label shot cocok gambar, langit tidak
menguasai frame (kecuali map memang tanah).
