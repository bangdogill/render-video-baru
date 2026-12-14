// Pengaturan camera views per proyek: scene membaca daftar shot dari
// projects/<nama>/camera.json, bukan angka kamera yang nempel di kode scene.
// Tiap shot: nama, mulai/selesai (detik), posisi kamera awal-akhir,
// target lihat awal-akhir, fov (boleh [awal, akhir]), dan easing gerakan.
//
// Sinkron narasi: shot boleh ditandai kata penanda — "kataMulai" (frasa kata
// pertama shot itu, mis. "In the material yard") atau "kalimat" (kalimat
// narasi penuh shot itu). Bila out/words.json hasil faster-whisper ada,
// start/end shot dihitung dari timestamp kata penanda itu sebelum capture,
// jadi gambar pindah tepat saat narasi pindah kalimat. start/end tertulis
// di camera.json hanya cadangan bila words.json belum ada / penanda tidak
// ketemu. Shot tanpa penanda tidak diubah waktunya.
//
// Pemakaian di scene:
//   import { loadCameraViews, applyCameraViews } from '../../engine/camera-views.js';
//   const shots = await loadCameraViews();          // membaca camera.json di folder proyek
//   // di dalam __setTime(t): applyCameraViews(camera, shots, t);

const EASING = {
  linear: v => v,
  smooth: v => v * v * (3 - 2 * v),
  easeIn: v => v * v,
  easeOut: v => 1 - (1 - v) * (1 - v),
  easeInOut: v => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2),
};

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, p) => a + (b - a) * p;
const lerp3 = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];

const normWord = w => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');

// Hitung start/end shot berpenanda dari words.json ([{word, start, end}]).
// Penanda dicari berurutan (shot berikutnya dicari setelah penanda shot
// sebelumnya) supaya frasa yang mirip tidak tertukar. Mengembalikan daftar
// shot baru; shot yang penandanya tidak ketemu mempertahankan waktu tertulis.
export function syncShotsToWords(shots, words) {
  if (!Array.isArray(words) || words.length === 0) return shots;
  const tokens = words.map(w => normWord(w.word));
  const out = shots.map(s => ({ ...s }));
  let cursor = 0;
  const starts = new Map();
  for (const shot of out) {
    const marker = shot.kataMulai ?? shot.kalimat;
    if (!marker) continue;
    const phrase = String(marker).split(/\s+/).map(normWord).filter(Boolean);
    if (phrase.length === 0) continue;
    let found = -1;
    for (let i = cursor; i + phrase.length <= tokens.length; i++) {
      if (phrase.every((p, j) => tokens[i + j] === p)) { found = i; break; }
    }
    if (found === -1) {
      console.warn(`[camera] penanda shot "${shot.name}" tidak ketemu di words.json, pakai waktu tertulis`);
      continue;
    }
    starts.set(shot, words[found].start);
    cursor = found + phrase.length;
  }
  if (starts.size === 0) return shots;
  const synced = out.filter(s => starts.has(s));
  synced.forEach((shot, i) => {
    shot.start = i === 0 && shot === out[0] ? 0 : starts.get(shot);
    const next = synced[i + 1];
    // Shot berpenanda terakhir berjalan sampai kata terakhir + ekor 0,4 dtk,
    // sama dengan ekor durasi capture.mjs.
    shot.end = next ? starts.get(next) : words[words.length - 1].end + 0.4;
  });
  for (const s of synced) {
    console.log(`[camera] shot "${s.name}" sinkron words.json: ${s.start.toFixed(2)}-${s.end.toFixed(2)} dtk`);
  }
  return out;
}

export async function loadCameraViews(url = 'camera.json', wordsUrl = '../../out/words.json') {
  const data = await (await fetch(url)).json();
  const shots = Array.isArray(data) ? data : data.shots;
  if (!Array.isArray(shots) || shots.length === 0) {
    throw new Error('camera.json: daftar "shots" kosong');
  }
  for (const s of shots) {
    for (const key of ['name', 'start', 'end', 'position', 'target']) {
      if (s[key] === undefined) throw new Error(`camera.json: shot "${s.name ?? '?'}" tidak punya "${key}"`);
    }
    if (s.easing !== undefined && !EASING[s.easing]) {
      throw new Error(`camera.json: easing "${s.easing}" tidak dikenal (${Object.keys(EASING).join(', ')})`);
    }
  }
  const sorted = [...shots].sort((a, b) => a.start - b.start);
  // Sinkron ke narasi bila ada shot berpenanda dan words.json sudah dibuat
  // (urutan workflow: VO -> words.json -> capture). Belum ada = waktu tertulis.
  if (sorted.some(s => s.kataMulai ?? s.kalimat)) {
    try {
      const words = await (await fetch(wordsUrl)).json();
      return syncShotsToWords(sorted, words).sort((a, b) => a.start - b.start);
    } catch {
      console.warn('[camera] out/words.json belum ada, pakai waktu tertulis camera.json');
    }
  }
  return sorted;
}

// Shot aktif pada detik t: shot terakhir yang start-nya sudah lewat.
// Di luar rentang, shot pertama/terakhir ditahan (tidak lompat ke nol).
export function shotAt(shots, t) {
  let active = shots[0];
  for (const s of shots) if (t >= s.start) active = s;
  return active;
}

export function applyCameraViews(camera, shots, t) {
  const shot = shotAt(shots, t);
  const span = Math.max(shot.end - shot.start, 0.0001);
  const raw = clamp01((t - shot.start) / span);
  const p = (EASING[shot.easing] ?? EASING.smooth)(raw);

  const pos = lerp3(shot.position.from, shot.position.to ?? shot.position.from, p);
  const tgt = lerp3(shot.target.from, shot.target.to ?? shot.target.from, p);
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(tgt[0], tgt[1], tgt[2]);

  const fov = Array.isArray(shot.fov) ? lerp(shot.fov[0], shot.fov[1], p) : (shot.fov ?? 42);
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  return shot.name;
}
