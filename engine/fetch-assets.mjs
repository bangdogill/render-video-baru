// Ambil aset Polyfork per kebutuhan dari CDN resmi saat render berjalan.
// Pemakaian: node engine/fetch-assets.mjs projects/<nama>
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const projectDir = process.argv[2];
if (!projectDir) { console.error('butuh folder proyek'); process.exit(1); }

const config = JSON.parse(await readFile(path.join(projectDir, 'config.json'), 'utf8'));
const outDir = path.join(projectDir, 'assets');
await mkdir(outDir, { recursive: true });

for (const id of config.assets ?? []) {
  const dest = path.join(outDir, `${id}.glb`);
  try { await access(dest); console.log('sudah ada', id); continue; } catch {}
  const url = `https://polyfork.dev/cdn/${id}.glb`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`gagal ambil ${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(dest, buf);
  console.log('diambil', id, buf.length, 'byte');
}
console.log('aset beres');
