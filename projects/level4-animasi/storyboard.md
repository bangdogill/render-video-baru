# Level 4 — Animasi (storyboard, ditulis sebelum scene)

Satu site, satu alur kerja tersusun, tidak loncat:
pekerja datang jalan → crane angkat balok → crane putar bawa balok →
balok uji patah di zona tes → dinding blok runtuh di zona tes.
Tiap gerak 4 detik, satu fokus, sebab-akibat terlihat:
antisipasi → gerak → overshoot/settle. Orang selalu di luar zona
bahaya (di belakang barrier / jauh dari beban dan runtuhan).
Kamera preset tabel Hendra (engine/kamera.js), shot ikut kalimat
VO lewat kataMulai → words.json. Aset dunia Polyfork; crane, balok,
dinding blok prosedural (mekanisme gerak tidak ada di kit).

Denah (utara = -z): jalur pejalan hijau selatan membujur timur-barat,
crane + rangka baja utara-tengah, zona tes berpagar timur
(balok uji + dinding blok), kabin barat, hoarding + pohon latar utara.

| # | Gerak | Detik | Preset | Fokus | Kejadian (awal → akhir) | Kalimat VO |
|---|-------|-------|--------|-------|-------------------------|------------|
| 1 | jalan | 0–4 | medium | pekerja di jalur hijau | jalan dari barat, langkah clip walk, berhenti tegak di tanda berhenti, idle | "The worker walks the safe path." |
| 2 | angkat | 4–8 | wide | crane + balok baja | balok di tanah, kabel menegang, balok terangkat pelan, goyang kecil lalu stabil di udara | "The crane lifts the steel beam." |
| 3 | putar | 8–12 | wide | crane berputar | jib slew 70° bawa balok ke atas rangka, overshoot kecil, settle, balok tetap tergantung kabel | "Then it swings over the frame." |
| 4 | patah | 12–16 | detail | balok beton di tumpuan | beban blok turun menekan tengah, retak muncul, balok patah dua, kedua ujung jatuh ke tanah + debu | "Too much load snaps the beam." |
| 5 | runtuh | 16–20 | wide | dinding blok | dinding berdiri, blok atas miring, runtuh berurutan ke depan, debu, sisa tumpukan diam | "And the loose wall collapses down." |

Cek masuk akal tiap detik sebelum serah: kaki menapak jalur (tidak
melayang/tembus benda), kabel selalu nyambung hook–balok, balok tidak
menembus rangka, orang tidak di bawah beban / dekat runtuhan, patahan
jatuh karena gravitasi (ujung turun, bukan naik), runtuhan jatuh ke
depan berurutan lalu diam (tidak bergoyang terus), label cocok gambar.
