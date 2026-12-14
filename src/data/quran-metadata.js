/**
 * Metadata pendamping untuk eQuran.id API v2.
 *
 * Teks Arab, terjemahan, transliterasi, tafsir, dan audio tetap berasal
 * dari eQuran v2. File ini hanya menyimpan batas juz berdasarkan
 * pasangan nomor surah dan nomor ayat.
 *
 * Nomor halaman Mushaf Standar Indonesia sengaja TIDAK diisi di sini
 * sebelum pemetaan halaman diverifikasi terhadap sumber/layout mushaf
 * yang tepat. Jangan menurunkan nomor halaman dari jumlah ayat.
 */

export const JUZ_STARTS = Object.freeze([
  { juz: 1, surah: 1, ayah: 1 },
  { juz: 2, surah: 2, ayah: 142 },
  { juz: 3, surah: 2, ayah: 253 },
  { juz: 4, surah: 3, ayah: 92 },
  { juz: 5, surah: 4, ayah: 24 },
  { juz: 6, surah: 4, ayah: 148 },
  { juz: 7, surah: 5, ayah: 83 },
  { juz: 8, surah: 6, ayah: 111 },
  { juz: 9, surah: 7, ayah: 88 },
  { juz: 10, surah: 8, ayah: 41 },
  { juz: 11, surah: 9, ayah: 94 },
  { juz: 12, surah: 11, ayah: 6 },
  { juz: 13, surah: 12, ayah: 53 },
  { juz: 14, surah: 15, ayah: 2 },
  { juz: 15, surah: 17, ayah: 1 },
  { juz: 16, surah: 18, ayah: 75 },
  { juz: 17, surah: 21, ayah: 1 },
  { juz: 18, surah: 23, ayah: 1 },
  { juz: 19, surah: 25, ayah: 21 },
  { juz: 20, surah: 27, ayah: 60 },
  { juz: 21, surah: 29, ayah: 45 },
  { juz: 22, surah: 33, ayah: 31 },
  { juz: 23, surah: 36, ayah: 22 },
  { juz: 24, surah: 39, ayah: 32 },
  { juz: 25, surah: 41, ayah: 47 },
  { juz: 26, surah: 46, ayah: 1 },
  { juz: 27, surah: 51, ayah: 31 },
  { juz: 28, surah: 58, ayah: 1 },
  { juz: 29, surah: 67, ayah: 1 },
  { juz: 30, surah: 78, ayah: 1 }
]);

/**
 * Mengembalikan nomor juz untuk ayat (surah, ayah).
 * Input harus nomor surah 1-114 dan nomor ayat yang valid dari API.
 */
export function getJuzNumber(surahNumber, ayahNumber) {
  const surah = Number(surahNumber);
  const ayah = Number(ayahNumber);
  if (!Number.isInteger(surah) || surah < 1 || surah > 114 ||
      !Number.isInteger(ayah) || ayah < 1) return null;

  let result = null;
  for (const start of JUZ_STARTS) {
    if (surah > start.surah || (surah === start.surah && ayah >= start.ayah)) {
      result = start.juz;
    } else {
      break;
    }
  }
  return result;
}

/**
 * Belum tersedia sampai pemetaan halaman Mushaf Standar Indonesia
 * diverifikasi. Return null agar UI tidak menampilkan nomor halaman palsu.
 */
export function getMushafPage() {
  return null;
}
