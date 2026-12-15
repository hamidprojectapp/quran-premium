import fs from 'node:fs';

const file = 'validation/dataset-csv/quran_data.csv';
const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);
const headers = lines[0].split(',');
const rows = lines.slice(1);

const expected = [
7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,
111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,
73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,
60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,
52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,
17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,
5,4,7,3,6,3,5,4,5,6
];

const errors = [];
const seen = new Set();
const counts = Array(114).fill(0);

for (let i = 0; i < rows.length; i++) {
  const cols = rows[i].split(',');
  const surah = Number(cols[1]);
  const ayah = Number(cols[5]);
  if (!surah || surah > 114 || !ayah) {
    errors.push(`Baris ${i + 2}: nomor surah/ayat tidak valid`);
    continue;
  }
  const key = `${surah}:${ayah}`;
  if (seen.has(key)) errors.push(`Duplikasi ${key}`);
  seen.add(key);
  counts[surah - 1]++;
}

console.log('Jumlah baris data:', rows.length);
console.log('Jumlah surah:', new Set(rows.map(r => r.split(',')[1])).size);
console.log('Jumlah pasangan surah-ayat unik:', seen.size);

for (let i = 0; i < 114; i++) {
  if (counts[i] !== expected[i]) {
    errors.push(`Surah ${i + 1}: ditemukan ${counts[i]}, seharusnya ${expected[i]}`);
  }
}

console.log('Jumlah masalah:', errors.length);
errors.slice(0, 50).forEach(e => console.log('ERROR:', e));

if (errors.length) process.exitCode = 1;
else console.log('LULUS: struktur jumlah ayat dan duplikasi.');
