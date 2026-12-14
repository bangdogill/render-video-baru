# Aturan struktur video (wajib dibaca sebelum membuat proyek)

## Urutan kerja
1. Buat HANYA `projects/<nama>/storyboard.json`. Jangan menulis scene dulu.
2. Jalankan `node engine/cek-storyboard.mjs projects/<nama>/storyboard.json` sampai lolos.
3. Tampilkan storyboard sebagai tabel di Ruang, lalu BERHENTI sampai Hendra ACC.
4. `vo` di config.json = gabungan semua `narration`, berurutan, tanpa diubah.
5. Buat VO dan words.json. Tiap shot di camera.json ditandai `kataMulai` (frasa kata pertama babak itu) atau `kalimat` (narasi penuh babak itu); engine menghitung `start`/`end` dari timestamp kata penanda di words.json sebelum capture, bukan dikira-kira. `start`/`end` tertulis hanya cadangan bila words.json belum ada.
6. Render 1 still per babak, tampilkan, tunggu ACC. Baru render penuh.

## Babak (urutan tetap, target sekitar 60 detik)
| id | isi |
|---|---|
| hook | hasil paling dramatis + ironi |
| stakes | kenapa benda ini penting |
| how | cara kerjanya |
| seed | tunjuk satu benda kecil: "ingat ini" |
| warning | tanda bahaya diabaikan |
| collapse | kejadian puncak |
| cause | jawaban tentang benda kecil di seed |
| lesson | kalimat penutup + pertanyaan |

## Aturan isi
- Narasi bahasa Inggris, total 100-135 kata.
- Satu babak: satu ide, satu `focus`, satu `action` yang terlihat di layar.
- `camera`: wide, medium, closeup, inside, atau map.
- `assets` hanya yang benar-benar ada di kit. Kalau tidak ada tulis "MISSING: <nama>", jangan diganti diam-diam.
- Fakta dan angka dicek ke sumber; tulis sumbernya di `source`.
