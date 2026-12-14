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
