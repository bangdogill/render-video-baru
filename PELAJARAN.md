# PELAJARAN
| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Thumbnail Polyfork 403 | Tanpa header User-Agent browser | Kirim User-Agent Mozilla saat ambil hero.png/GLB dari polyfork.dev |
| Aset terlihat bagus satu-satu, video tetap kaku | Aset tanpa tugas cerita = tur zona | Tiap aset masuk frame wajib tugas: sebab, reaksi, foreground, atau skala |
| tower-crane-top kecil sekali di lembar kontak | Skala thumbnail tidak sama antar-aset | Ukur bounding box GLB sebelum tata dunia (Level 2) |
| Karakter pose jalan semua | Clip bawaan Idle/Walk/Run saja | Gerakan kerja dibuat kode; jangan klaim akting dari pose bawaan |
| Tampak atas kepotong samping | Dunia lebih lebar dari frame 9:16 | Kamera atas lebih tinggi, cek semua zona masuk |
| Tokoh T-pose di still | AnimationMixer belum update | mixer.update(dt) sebelum render |
| Kicker kuning hilang di langit | Kontras rendah | Alas gelap transparan di belakang kicker |
| Bukit kerucut terlihat buatan | Cone polos warna tanah | Catat cacat; ganti pohon jauh/tekstur di level berikut |
| Langit polos 35-40% frame | Kamera jauh, horizon di tengah, latar kosong | Kamera rendah dekat + menunduk, foreground tepi, garis pohon latar; ukur % warna langit, target <=20% |
| Awan bola terlihat seperti UFO | Sphere pipih abu di langit | Buang awan prosedural; latar berlapis cukup garis pohon + bukit |
| Foreground menutup fokus | Objek tepi terlalu dekat/besar | Foreground di jarak 6-7,5 dari kamera, offset tepi 3,8-4,4 |

## Dunia konstruksi jelek -> akal yang dipakai (14 Des 2026)
- Gejala: tanah gurun polos, aset terisolasi di bidang kosong, palet abu-coklat, tokoh kecil, bukit kerucut. Video pasti hancur (vonis Hendra).
- Bedah dunia hidup (demo Polyfork + Kampung Bangun v2): padat bertumpuk 3 lapis, tanah banyak bidang warna, pohon besar membingkai tepi, tokoh besar depan terpotong, warna jenuh kontras, bayangan panjang.
- Akal di projects/level2-konstruksi/: tanah tekstur canvas (kerikil/bekas ban/genangan) + sebaran batu/rumput/papan instanced; halaman kompak ~55 aset bertumpuk latar rangka+scaffold+crane, tengah mesin, depan mandor+barrier+cone; oak besar belakang hoarding + skyline + awan mengisi langit; skala aset dibatasi footprint (target tinggi saja bikin rangka/precast raksasa); cahaya sore hangat; __setTime(t) crane/excavator/pekerja/awan siap gerak.
- Langit polos terukur %frame: hero 20,7 atas 0 mandor 20,0 galian 20,8 rangka 23,2 material 19,4.
- Cacat sisa: skyline masih blok pucat, awan pipih, jalur hijau masih keras, gerak belum ditonton sebagai video.
- Level2 gerak perbaikan (14 Des 2026): excavator GLB tanpa rig lengan = cuma putar; ganti prosedural boom/stick/bucket siklus gali-angkat-slew-buang tanah jatuh ke truk. Orang lalu lalang dekat alat berat = fatal; zona eksklusi pagar+barrier+cone, pekerja hanya jalur pejalan hijau/kabin, mandor berhenti di luar barrier. Mandor lompat = salah; jalan clip walk -> berhenti idle -> sinyal paddle oranye naik/turun, tanpa lompat.
- Crane GLB kecil tidak terbaca = dianggap tidak ada. Mesin hero harus besar di frame atau klaimnya dihapus dari narasi.
- Tongkat sign harus nempel tanah/tangan terlihat; melayang di samping badan = cacat.
- Bucket harus di atas BAK truk, bukan kabin: cek tampak atas posisi bak vs bucket sebelum render.
- Jarak kamera dari bounding box: bola pembungkus kejauhan untuk box lebar di frame 9:16; proyeksikan box ke bidang frame.
