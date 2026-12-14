# Bukti Level 3 — Kamera

Storyboard dulu: `projects/level3-kamera/storyboard.md` (alur lokasi →
orang → mesin → detail → inside → map). Scene memakai engine/kamera.js
preset tabel Hendra, jarak dari bounding box fokus, margin menjaga objek
fokus utuh awal-akhir gerak. 10 still 1080x1920 dicek mata sendiri:

1. 01-wide-site — wide, site utuh
2. 02-wide-rangka — wide, rangka + scaffold utuh
3. 03-medium-mandor — medium, mandor utuh
4. 04-medium-excavator — medium, excavator + loader di balik pagar
5. 05-closeup-sign — detail, sign SAFETY FIRST terbaca + cone
6. 06-closeup-mixer — detail, truk molen utuh
7. 07-inside-rangka — inside rangka, kolom foreground, excavator terlihat
8. 08-inside-kabin — inside pintu kabin, kusen membingkai site
9. 09-map-site — top, tata letak zona
10. 10-map-galian — top, zona galian berpagar

kontak.png = lembar kontak 10 shot.
Cacat jujur: tanah masih polos coklat, langit polos di shot medium/inside,
mesin diam (yang bergerak kamera), gerak video belum ditonton.
Render: dispatch project=level3-kamera. Lulus hanya ACC Hendra.
