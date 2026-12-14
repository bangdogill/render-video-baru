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
