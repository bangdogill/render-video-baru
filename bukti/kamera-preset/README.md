# Bukti engine/kamera.js — 7 preset
Proyek render: `projects/kamera-preset` (dispatch project=kamera-preset).
Satu klip +-3 detik per preset, 1080x1920, shot mengikuti kalimat words.json.

| preset | sudut | FOV | gerak | fokus |
|---|---|---|---|---|
| wide | 37° | 40 | push_in | lokasi utuh |
| medium | 6° | 32 | push_in | mandor |
| cutaway | 3° | 25 | static | pipa dalam tanah |
| top | 88° | 30 | pull_out | tata letak |
| underwater | 0° | 37 | push_in | ikan kolam |
| detail | 27° | 30 | push_in | sekop+ember |
| ground | 10° | 35 | static | cone menjulang |

Jarak kamera dihitung dari bounding box fokus (proyeksi box ke frame 9:16),
bukan angka kira-kira. Still kontak dicek mata sebelum push.
