import fs from 'node:fs';
const { beats = [] } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const urutan = ['hook','stakes','how','seed','warning','collapse','cause','lesson'];
const err = [];
if (beats.map(b => b.id).join() !== urutan.join()) err.push('Urutan babak harus: ' + urutan.join(' > '));
for (const b of beats) {
  for (const k of ['narration','camera','focus','action','source'])
    if (!b[k]) err.push(`${b.id}: ${k} kosong`);
  if (!['wide','medium','closeup','inside','map'].includes(b.camera)) err.push(`${b.id}: camera tidak dikenal`);
  if (!b.assets?.length) err.push(`${b.id}: assets kosong`);
}
const kata = beats.map(b => b.narration || '').join(' ').split(/\s+/).filter(Boolean).length;
if (kata < 100 || kata > 135) err.push(`Total ${kata} kata, harus 100-135`);
console.log(err.length ? err.join('\n') : `LOLOS (${kata} kata)`);
process.exit(err.length ? 1 : 0);
