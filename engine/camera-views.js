// Pengaturan camera views per proyek: scene membaca daftar shot dari
// projects/<nama>/camera.json, bukan angka kamera yang nempel di kode scene.
// Tiap shot: nama, mulai/selesai (detik), posisi kamera awal-akhir,
// target lihat awal-akhir, fov (boleh [awal, akhir]), dan easing gerakan.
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

export async function loadCameraViews(url = 'camera.json') {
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
  return [...shots].sort((a, b) => a.start - b.start);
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
