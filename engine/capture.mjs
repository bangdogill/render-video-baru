// Renderer deterministik: Chromium headless memotret scene frame demi frame,
// FFmpeg menggabungkannya jadi MP4. Ditulis segar untuk sistem render baru.
// Pemakaian: node engine/capture.mjs projects/<nama> [out.mp4]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

const projectDir = process.argv[2] ?? 'projects/tes-mandor-excavator';
const outFile = process.argv[3] ?? 'out/video.mp4';
const config = JSON.parse(await readFile(path.join(projectDir, 'config.json'), 'utf8'));
const fps = Number(process.env.RENDER_FPS ?? config.fps ?? 30);
const duration = Number(process.env.RENDER_SECONDS ?? config.duration ?? 10);
const width = config.width ?? 1080;
const height = config.height ?? 1920;
const totalFrames = Math.round(fps * duration);

// Server statis kecil untuk folder repo ini.
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const file = path.join(process.cwd(), decodeURIComponent(url.pathname));
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': mime[path.extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end('tidak ada'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

await mkdir(path.dirname(outFile), { recursive: true });
const framesDir = path.join(projectDir, 'frames');
await rm(framesDir, { recursive: true, force: true });
await mkdir(framesDir, { recursive: true });

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width, height } });
page.on('console', m => console.log('[scene]', m.text()));
page.on('pageerror', e => console.error('[scene error]', e.message));
await page.goto(`http://127.0.0.1:${port}/${projectDir}/index.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
console.log(`scene siap, render ${totalFrames} frame ${width}x${height} @${fps}fps`);

for (let i = 0; i < totalFrames; i++) {
  const t = i / fps;
  await page.evaluate(tt => window.__setTime(tt), t);
  await page.screenshot({ path: path.join(framesDir, `f${String(i).padStart(5, '0')}.png`) });
  if (i % 60 === 0) console.log('frame', i, '/', totalFrames);
}
await browser.close();
server.close();

await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', ['-y', '-framerate', String(fps), '-i', path.join(framesDir, 'f%05d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
    '-movflags', '+faststart', outFile], { stdio: 'inherit' });
  ff.on('close', code => code === 0 ? resolve() : reject(new Error('ffmpeg gagal ' + code)));
});
console.log('video jadi:', outFile);
