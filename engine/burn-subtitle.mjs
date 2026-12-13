// Gabung VO + loudness -14 LUFS. Subtitle karaoke utama dirender overlay HTML
// di capture (header/footer); BURN_ASS=1 membakar ASS sebagai alternatif.
// Pemakaian: node engine/burn-subtitle.mjs video.mp4 vo.wav words.json out.mp4
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const [video, vo, wordsFile, out] = process.argv.slice(2);
const words = JSON.parse(await readFile(wordsFile, 'utf8'));

// Kelompokkan 3 kata per baris, timing karaoke \k per kata (centidetik).
const groups = [];
for (let i = 0; i < words.length; i += 3) groups.push(words.slice(i, i + 3));
const ts = s => {
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60),
        sec = (s % 60).toFixed(2).padStart(5, '0');
  return `${h}:${String(m).padStart(2, '0')}:${sec}`;
};
let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, Outline, Shadow
Style: Karaoke,DejaVu Sans,64,&H00FFFFFF,&H0000D7FF,&H00000000,&H64000000,-1,2,60,60,300,3,1

[Events]
Format: Layer, Start, End, Style, Text
`;
for (const g of groups) {
  const start = g[0].start, end = g[g.length - 1].end + 0.15;
  const text = g.map(w => `{\\k${Math.max(1, Math.round((w.end - w.start) * 100))}}${w.word}`).join(' ');
  ass += `Dialogue: 0,${ts(start)},${ts(end)},Karaoke,${text}\n`;
}
await writeFile('out/subtitle.ass', ass);

// Ukur loudness VO dulu (loudnorm dua tahap menuju -14 LUFS).
const measure = spawnSync('ffmpeg', ['-i', vo, '-af',
  'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
  { encoding: 'utf8' });
const json = measure.stderr.match(/\{[\s\S]*\}/)?.[0];
const m = json ? JSON.parse(json) : null;
const loud = m
  ? `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`
  : 'loudnorm=I=-14:TP=-1.5:LRA=11';
console.log('loudnorm:', loud);

const r = spawnSync('ffmpeg', ['-y', '-i', video, '-i', vo,
  '-filter_complex', process.env.BURN_ASS==='1' ? `[0:v]ass=out/subtitle.ass[v];[1:a]${loud}[a]` : `[0:v]null[v];[1:a]${loud}[a]`,
  '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '18',
  '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
  '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log('final:', out);
