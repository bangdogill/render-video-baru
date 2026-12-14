// Kamera preset 7 jenis shot (tabel Hendra, bedah referensi 14 Des 2026).
//
// | preset     | sudut dari atas | FOV   | fungsi                                  |
// |------------|-----------------|-------|-----------------------------------------|
// | wide       | 30-45°          | 35-45 | kenalkan lokasi dan perubahan           |
// | medium     | 0-10°           | 30-35 | penonton merasa terlibat (karakter)      |
// | cutaway    | 0-5°            | 20-30 | potongan samping: lihat isi             |
// | top        | 90°             | 30    | tampak atas: jelaskan arah              |
// | underwater | 0°              | 35-40 | masuk ke dunia bawah permukaan          |
// | detail     | 20-35°          | 30    | closeup alat: fokus satu benda          |
// | ground     | 5-15°           | 35    | rendah dekat tanah: subjek mengancam    |
//
// Ritme: ganti shot tiap 2-3 detik mengikuti kalimat narasi.
// Satu kalimat, satu gambar yang membuktikannya: shot ditandai kataMulai/
// kalimat dan waktunya dihitung dari words.json (syncShotsToWords).
// Gerak kamera pelan: push_in (mendekat), pull_out (mundur perlihatkan
// hasil), static. Semua easing halus, tidak ada gerak linear kaku.
//
// Jarak kamera TIDAK dikira-kira: dihitung dari bounding box objek fokus
// supaya objek utuh masuk frame 9:16 dengan margin preset.
//
// Pemakaian di scene:
//   import { PRESET, buatShot, terapkanKamera } from '../../engine/kamera.js';
//   const box = new THREE.Box3().setFromObject(excavator);
//   const shots = [
//     buatShot('wide',   box, { name:'hero',  start:0, end:3, gerak:'push_in', azimuth:25 }),
//     buatShot('detail', boxBucket, { name:'gali', start:3, end:6, gerak:'static', azimuth:-40 }),
//   ];
//   // di __setTime(t): terapkanKamera(cam, shots, t);
// Shot hasil buatShot kompatibel dengan camera.json (position/target/fov),
// jadi bisa juga ditulis ke camera.json dan dibaca camera-views.js.

import { syncShotsToWords } from './camera-views.js';

export const PRESET = {
  wide:       { elevasi: 37, fov: 40, margin: 1.18, fungsi: 'Kenalkan lokasi dan perubahan' },
  medium:     { elevasi: 6,  fov: 32, margin: 1.12, fungsi: 'Karakter medium, penonton terlibat' },
  cutaway:    { elevasi: 3,  fov: 25, margin: 1.10, fungsi: 'Potongan samping, lihat isi' },
  top:        { elevasi: 88, fov: 30, margin: 1.15, fungsi: 'Tampak atas, jelaskan arah' },
  underwater: { elevasi: 0,  fov: 37, margin: 1.12, fungsi: 'Di bawah permukaan' },
  detail:     { elevasi: 27, fov: 30, margin: 1.08, fungsi: 'Closeup alat, fokus satu benda' },
  ground:     { elevasi: 10, fov: 35, margin: 1.12, fungsi: 'Rendah dekat tanah, subjek mengancam' },
};

const EASING = {
  smooth: v => v * v * (3 - 2 * v),
  easeInOut: v => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2),
  easeOut: v => 1 - (1 - v) * (1 - v),
};
const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, p) => a + (b - a) * p;
const rad = d => (d * Math.PI) / 180;

// Jarak kamera dari pusat bounding box supaya seluruh box masuk frame.
// Frame vertikal 9:16: FOV horizontal jauh lebih sempit dari vertikal,
// jadi yang menentukan adalah FOV terkecil. Pakai bola pembungkus box
// (radius = setengah diagonal) supaya objek utuh dari sudut mana pun.
export function hitungJarak(box, fovVertikal, aspek = 1080 / 1920, margin = 1.12, elevasi = 20, azimuth = 0) {
  const size = box.max && box.min
    ? { x: box.max.x - box.min.x, y: box.max.y - box.min.y, z: box.max.z - box.min.z }
    : box.size;
  const vfov = rad(fovVertikal);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspek);
  // Proyeksikan box ke bidang frame menurut arah pandang: lebar mendatar,
  // tinggi tegak (kedalaman tanah ikut jadi tinggi saat kamera menunduk),
  // dan kedalaman sepanjang arah pandang ditambahkan di belakang.
  const el = rad(elevasi), az = Math.abs(rad(azimuth));
  const lebar = size.x * Math.cos(az) + size.z * Math.sin(az);
  const dalam = size.x * Math.sin(az) + size.z * Math.cos(az);
  const tinggi = size.y * Math.cos(el) + dalam * Math.sin(el);
  const kedalaman = dalam * Math.cos(el) + size.y * Math.sin(el);
  const jarakLebar = (lebar / 2) / Math.tan(hfov / 2);
  const jarakTinggi = (tinggi / 2) / Math.tan(vfov / 2);
  return (Math.max(jarakLebar, jarakTinggi) + kedalaman / 2) * margin;
}

function pusatBox(box) {
  if (box.max && box.min) return [
    (box.max.x + box.min.x) / 2, (box.max.y + box.min.y) / 2, (box.max.z + box.min.z) / 2];
  return box.center;
}

// Posisi kamera dari pusat fokus + jarak + elevasi (sudut dari atas,
// 0 = sejajar mata, 90 = tepat di atas) + azimuth (putaran mendatar,
// 0 = dari selatan/+z menghadap -z, positif memutar ke timur/+x).
export function posisiKamera(pusat, jarak, elevasi, azimuth) {
  const el = rad(elevasi), az = rad(azimuth);
  return [
    pusat[0] + jarak * Math.cos(el) * Math.sin(az),
    pusat[1] + jarak * Math.sin(el),
    pusat[2] + jarak * Math.cos(el) * Math.cos(az),
  ];
}

// Buat satu shot dari preset + bounding box objek fokus.
// opsi: name, start, end, kataMulai/kalimat (sinkron words.json),
// gerak: 'push_in' | 'pull_out' | 'static' (default push_in pelan),
// azimuth (derajat), elevasi/fov/margin menimpa preset bila perlu,
// targetGeser: [x,y,z] menggeser titik lihat dari pusat box,
// jarakFaktor: pengali jarak akhir (push_in 0.82, pull_out 1.22 bawaan).
export function buatShot(presetNama, box, opsi = {}) {
  const preset = PRESET[presetNama];
  if (!preset) throw new Error(`preset kamera "${presetNama}" tidak dikenal (${Object.keys(PRESET).join(', ')})`);
  const fov = opsi.fov ?? preset.fov;
  const elevasi = opsi.elevasi ?? preset.elevasi;
  const azimuth = opsi.azimuth ?? 0;
  const pusat = pusatBox(box);
  const geser = opsi.targetGeser ?? [0, 0, 0];
  const target = [pusat[0] + geser[0], pusat[1] + geser[1], pusat[2] + geser[2]];
  const jarak = hitungJarak(box, fov, opsi.aspek ?? 1080 / 1920, opsi.margin ?? preset.margin, elevasi, azimuth);
  const gerak = opsi.gerak ?? 'push_in';
  const faktorAkhir = opsi.jarakFaktor ?? (gerak === 'push_in' ? 0.82 : gerak === 'pull_out' ? 1.22 : 1);
  // pull_out mulai dekat lalu mundur; push_in mulai jauh lalu mendekat.
  const jarakAwal = gerak === 'pull_out' ? jarak / faktorAkhir : jarak;
  const jarakAkhir = gerak === 'pull_out' ? jarak : jarak * faktorAkhir;
  const azAkhir = azimuth + (opsi.azimuthGeser ?? 0);
  return {
    name: opsi.name ?? presetNama,
    preset: presetNama,
    label: opsi.label ?? preset.fungsi,
    start: opsi.start ?? 0,
    end: opsi.end ?? 3,
    ...(opsi.kataMulai ? { kataMulai: opsi.kataMulai } : {}),
    ...(opsi.kalimat ? { kalimat: opsi.kalimat } : {}),
    fov,
    easing: opsi.easing ?? 'smooth',
    gerak,
    position: {
      from: posisiKamera(target, jarakAwal, elevasi, azimuth),
      to: posisiKamera(target, jarakAkhir, elevasi, azAkhir),
    },
    target: { from: target, to: target },
  };
}

// Sinkronkan waktu shot ke kalimat narasi di words.json: ganti shot
// mengikuti kalimat, ritme 2-3 detik per shot dari narasi itu sendiri.
export function sinkronWords(shots, words) {
  return syncShotsToWords(shots, words);
}

// Terapkan shot aktif pada detik t ke kamera three.js.
// Mengembalikan nama shot aktif (untuk label zona dsb).
export function terapkanKamera(camera, shots, t) {
  let shot = shots[0];
  for (const s of shots) if (t >= s.start) shot = s;
  const span = Math.max(shot.end - shot.start, 0.0001);
  const p = (EASING[shot.easing] ?? EASING.smooth)(clamp01((t - shot.start) / span));
  const pos = shot.position.from.map((v, i) => lerp(v, shot.position.to[i], p));
  const tgt = shot.target.from.map((v, i) => lerp(v, shot.target.to[i], p));
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(tgt[0], tgt[1], tgt[2]);
  if (camera.fov !== shot.fov) { camera.fov = shot.fov; camera.updateProjectionMatrix(); }
  return shot.name;
}
