import { getJuzNumber, JUZ_STARTS } from '../src/data/quran-metadata.js';

const BASE = 'https://equran.id/api/v2';
const expectedAyahs = 6236;
const failures = [];
const availableAyahs = new Set();
const firstAyahByJuz = new Map();

let total = 0;
let previousJuz = 0;

for (let number = 1; number <= 114; number++) {
  try {
    const response = await fetch(`${BASE}/surat/${number}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const json = await response.json();
    const surah = json.data;

    if (json.code !== 200 || !Array.isArray(surah?.ayat)) {
      throw new Error(`Struktur respons tidak sesuai`);
    }

    if (surah.nomor !== number) {
      failures.push(`Nomor surah tidak cocok: ${number}`);
    }

    if (surah.ayat.length !== surah.jumlahAyat) {
      failures.push(`Jumlah ayat surah ${number} tidak cocok`);
    }

    for (const ayah of surah.ayat) {
      const ayahNumber = Number(ayah.nomorAyat);
      const juz = getJuzNumber(number, ayahNumber);

      availableAyahs.add(`${number}:${ayahNumber}`);

      if (!juz) {
        failures.push(`Tidak ada Juz untuk ${number}:${ayahNumber}`);
        continue;
      }

      if (juz < previousJuz) {
        failures.push(`Urutan Juz mundur pada ${number}:${ayahNumber}`);
      }

      previousJuz = juz;

      if (!firstAyahByJuz.has(juz)) {
        firstAyahByJuz.set(juz, `${number}:${ayahNumber}`);
      }

      total++;
    }
  } catch (error) {
    failures.push(`Surah ${number}: ${error.message}`);
  }
}

if (total !== expectedAyahs) {
  failures.push(`Total ayat ${total}, seharusnya ${expectedAyahs}`);
}

if (JUZ_STARTS.length !== 30) {
  failures.push(`Jumlah batas Juz ${JUZ_STARTS.length}, seharusnya 30`);
}

for (const start of JUZ_STARTS) {
  const key = `${start.surah}:${start.ayah}`;

  if (!availableAyahs.has(key)) {
    failures.push(`Batas Juz ${start.juz} tidak ditemukan di API: ${key}`);
  }

  const actual = firstAyahByJuz.get(start.juz);
  if (actual !== key) {
    failures.push(`Juz ${start.juz}: metadata ${key}, hasil pemetaan ${actual ?? 'tidak ada'}`);
  }
}

console.log('=== VALIDASI BATAS JUZ MUSHAF STANDAR INDONESIA ===');
console.log(`Jumlah surah diperiksa: 114`);
console.log(`Jumlah ayat diperiksa: ${total}`);
console.log(`Jumlah batas Juz: ${JUZ_STARTS.length}`);
console.log('\nBatas Juz berdasarkan metadata dan hasil pemetaan:');

for (const start of JUZ_STARTS) {
  const key = `${start.surah}:${start.ayah}`;
  const actual = firstAyahByJuz.get(start.juz);
  const status = actual === key && availableAyahs.has(key) ? 'OK' : 'PERIKSA';

  console.log(
    `Juz ${String(start.juz).padStart(2, '0')}: ${key} [${status}]`
  );
}

console.log('\nNomor halaman Mushaf Indonesia: belum divalidasi.');

if (failures.length) {
  console.error(`\nGAGAL: ${failures.length} temuan`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('\nLULUS: 6.236 ayat dan seluruh 30 batas Juz MSI tervalidasi.');
}
