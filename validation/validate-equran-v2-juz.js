/**
 * Validasi metadata juz terhadap seluruh ayat dari eQuran.id API v2.
 * Jalankan: node validation/validate-equran-v2-juz.js
 * Script hanya membaca API dan melaporkan hasil; tidak mengubah data aplikasi.
 */
import { getJuzNumber, JUZ_STARTS } from '../src/data/quran-metadata.js';

const BASE = 'https://equran.id/api/v2';
const expectedAyahs = 6236;
const failures = [];
let total = 0;
let previousJuz = 0;
let firstAyahByJuz = new Map();

async function fetchSurah(number) {
  const response = await fetch(`${BASE}/surat/${number}`);
  if (!response.ok) throw new Error(`HTTP ${response.status} saat mengambil surah ${number}`);
  const json = await response.json();
  if (json.code !== 200 || !Array.isArray(json.data?.ayat)) {
    throw new Error(`Struktur respons tidak sesuai untuk surah ${number}`);
  }
  return json.data;
}

for (let number = 1; number <= 114; number++) {
  try {
    const surah = await fetchSurah(number);
    if (surah.nomor !== number) failures.push(`Nomor surah tidak cocok: ${number}`);
    if (surah.ayat.length !== surah.jumlahAyat) {
      failures.push(`Surah ${number}: jumlahAyat=${surah.jumlahAyat}, data ayat=${surah.ayat.length}`);
    }

    for (const ayah of surah.ayat) {
      const juz = getJuzNumber(number, ayah.nomorAyat);
      if (!juz) failures.push(`Tidak ada juz untuk ${number}:${ayah.nomorAyat}`);
      if (juz < previousJuz) failures.push(`Urutan juz mundur pada ${number}:${ayah.nomorAyat}`);
      previousJuz = juz;
      if (!firstAyahByJuz.has(juz)) firstAyahByJuz.set(juz, `${number}:${ayah.nomorAyat}`);
      total++;
    }
  } catch (error) {
    failures.push(error.message);
  }
}

for (let juz = 1; juz <= 30; juz++) {
  if (!firstAyahByJuz.has(juz)) failures.push(`Juz ${juz} tidak memiliki ayat`);
}
if (total !== expectedAyahs) failures.push(`Total ayat ${total}, seharusnya ${expectedAyahs}`);
if (JUZ_STARTS.length !== 30) failures.push(`Jumlah batas juz ${JUZ_STARTS.length}, seharusnya 30`);

console.log('=== VALIDASI METADATA JUZ eQURAN V2 ===');
console.log(`Jumlah surah diperiksa: 114`);
console.log(`Jumlah ayat diperiksa: ${total}`);
console.log(`Jumlah batas juz: ${JUZ_STARTS.length}`);
console.log('Ayat awal setiap juz:');
for (let juz = 1; juz <= 30; juz++) {
  console.log(`Juz ${String(juz).padStart(2, '0')}: ${firstAyahByJuz.get(juz) ?? 'TIDAK ADA'}`);
}
console.log('Nomor halaman Mushaf Indonesia: belum divalidasi dan tidak dibuat oleh script ini.');

if (failures.length) {
  console.error(`\nGAGAL: ${failures.length} temuan`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nLULUS: seluruh 6.236 ayat terpetakan tepat ke 30 juz.');
}
