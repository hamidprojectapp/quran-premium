import { getJuzNumber, JUZ_STARTS } from '../data/quran-metadata.js';

const BASE = 'https://equran.id/api/v2';
let surahListPromise = null;
const surahCache = new Map();

const RECITERS = {
  'ar.alafasy': '05',
  'ar.abdurrahmaansudais': '03',
  'equran.01': '01',
  'equran.02': '02',
  'equran.03': '03',
  'equran.04': '04',
  'equran.05': '05',
  'equran.06': '06'
};

async function request(path) {
  const response = await fetch(BASE + path);
  if (!response.ok) throw new Error('Tidak dapat mengambil data eQuran. Periksa koneksi internet.');
  const json = await response.json();
  if (json.code !== 200 || !json.data) {
    throw new Error(json.message || 'Gagal memuat data eQuran.');
  }
  return json.data;
}

export async function getSurahs() {
  if (!surahListPromise) {
    surahListPromise = request('/surat').then(data =>
      data.map(s => ({
        number: s.nomor,
        name: s.nama,
        englishName: s.namaLatin,
        numberOfAyahs: s.jumlahAyat,
        revelationType: s.tempatTurun
      }))
    ).catch(error => {
      surahListPromise = null;
      throw error;
    });
  }
  return surahListPromise;
}

async function getSurahData(number) {
  const n = Number(number);
  if (!surahCache.has(n)) {
    const promise = request('/surat/' + n).catch(error => {
      surahCache.delete(n);
      throw error;
    });
    surahCache.set(n, promise);
  }
  return surahCache.get(n);
}

function reciterCode(reciter = 'ar.alafasy') {
  const code = RECITERS[reciter];
  if (!code) {
    throw new Error('Qari ini belum tersedia di eQuran v2. Silakan pilih salah satu qari yang didukung.');
  }
  return code;
}

function globalAyahNumber(surahNumber, ayahNumber, list) {
  return list
    .filter(s => s.number < surahNumber)
    .reduce((total, s) => total + s.numberOfAyahs, 0) + ayahNumber;
}

function makeAyah(data, ayah, globalNumber) {
  return {
    number: globalNumber,
    numberInSurah: ayah.nomorAyat,
    text: ayah.teksArab,
    surah: {
      number: data.nomor,
      name: data.nama,
      englishName: data.namaLatin
    },
    juz: getJuzNumber(data.nomor, ayah.nomorAyat),
    page: null
  };
}

export async function getSurah(number) {
  const data = await getSurahData(number);
  const list = await getSurahs();

  const arabic = {
    number: data.nomor,
    name: data.namaLatin,
    englishName: data.namaLatin,
    numberOfAyahs: data.jumlahAyat,
    ayahs: data.ayat.map(a =>
      makeAyah(data, a, globalAyahNumber(data.nomor, a.nomorAyat, list))
    )
  };

  const translation = {
    ayahs: data.ayat.map(a => ({
      numberInSurah: a.nomorAyat,
      text: a.teksIndonesia
    }))
  };

  return [arabic, translation];
}

export async function getAyah(number) {
  const target = Number(number);
  const list = await getSurahs();
  let total = 0;
  let selected = null;
  let localNumber = 0;

  for (const surah of list) {
    if (target <= total + surah.numberOfAyahs) {
      selected = surah;
      localNumber = target - total;
      break;
    }
    total += surah.numberOfAyahs;
  }

  if (!selected || target < 1) return [null, null];

  const data = await getSurahData(selected.number);
  const ayah = data.ayat[localNumber - 1];
  if (!ayah) return [null, null];

  const surahInfo = {
    number: data.nomor,
    name: data.nama,
    englishName: data.namaLatin
  };

  return [
    {
      number: target,
      numberInSurah: ayah.nomorAyat,
      text: ayah.teksArab,
      surah: surahInfo
    },
    {
      number: target,
      numberInSurah: ayah.nomorAyat,
      text: ayah.teksIndonesia,
      surah: surahInfo
    }
  ];
}

function getJuzBounds(number) {
  const n = Number(number);
  const start = JUZ_STARTS.find(x => x.juz === n);
  if (!start) throw new Error('Nomor Juz tidak valid.');

  const next = JUZ_STARTS.find(x => x.juz === n + 1);
  return {
    start,
    end: next
      ? { surah: next.surah, ayah: next.ayah - 1 }
      : { surah: 114, ayah: 6 }
  };
}

async function getJuzAyahs(number) {
  const { start, end } = getJuzBounds(number);
  const list = await getSurahs();
  const surahs = list.filter(s =>
    s.number >= start.surah && s.number <= end.surah
  );

  const details = await Promise.all(
    surahs.map(s => getSurahData(s.number))
  );

  const result = [];
  for (const data of details) {
    for (const ayah of data.ayat) {
      const s = data.nomor;
      const a = ayah.nomorAyat;
      const afterStart = s > start.surah || (s === start.surah && a >= start.ayah);
      const beforeEnd = s < end.surah || (s === end.surah && a <= end.ayah);

      if (afterStart && beforeEnd && getJuzNumber(s, a) === Number(number)) {
        result.push({ data, ayah });
      }
    }
  }
  return { result, list };
}

export async function getJuz(number) {
  const { result, list } = await getJuzAyahs(number);

  const arabic = {
    ayahs: result.map(({ data, ayah }) =>
      makeAyah(data, ayah, globalAyahNumber(data.nomor, ayah.nomorAyat, list))
    )
  };

  const translation = {
    ayahs: result.map(({ ayah }) => ({
      text: ayah.teksIndonesia,
      numberInSurah: ayah.nomorAyat
    }))
  };

  return [arabic, translation];
}

export async function getBismillahAudio(reciter = 'ar.alafasy') {
  const data = await getSurahData(1);
  return data.ayat[0]?.audio?.[reciterCode(reciter)] || null;
}

export async function getSurahAudio(number, reciter = 'ar.alafasy') {
  const data = await getSurahData(number);
  const code = reciterCode(reciter);

  return {
    ayahs: data.ayat.map(a => ({
      audio: a.audio?.[code] || null
    })),
    audioFull: data.audioFull?.[code] || null
  };
}

export async function getJuzAudio(number, reciter = 'ar.alafasy') {
  const { result } = await getJuzAyahs(number);
  const code = reciterCode(reciter);

  return {
    ayahs: result.map(({ ayah }) => ({
      audio: ayah.audio?.[code] || null
    }))
  };
}

export async function searchAyahs(keyword) {
  const query = String(keyword || '').trim().toLocaleLowerCase('id');
  if (!query) return { matches: [] };

  const list = await getSurahs();
  const details = await Promise.all(
    list.map(s => getSurahData(s.number))
  );

  const matches = [];
  for (const data of details) {
    for (const ayah of data.ayat) {
      if (
        ayah.teksIndonesia?.toLocaleLowerCase('id').includes(query) ||
        ayah.teksArab?.includes(query) ||
        ayah.teksLatin?.toLocaleLowerCase('id').includes(query)
      ) {
        matches.push({
          surah: {
            number: data.nomor,
            name: data.nama,
            englishName: data.namaLatin
          },
          numberInSurah: ayah.nomorAyat,
          text: ayah.teksIndonesia
        });
      }
    }
  }
  return { matches };
}

// API eQuran v2 belum menyediakan terjemahan per kata.
// Sementara mempertahankan layanan lama agar fitur yang ada tidak rusak.
export async function getSurahWordTranslations(number) {
  const url = 'https://api.quran.com/api/v4/verses/by_chapter/' +
    number +
    '?language=id&words=true&word_fields=text_uthmani,translation&translations=33&per_page=300';

  const response = await fetch(url);
  if (!response.ok) throw new Error('Terjemahan per kata belum dapat dimuat.');

  const json = await response.json();
  return Object.fromEntries(
    (json.verses || []).map(v => [v.verse_key, v.words || []])
  );
}

const tafsirCache = new Map();

export async function getSurahTafsir(number) {
  const n = Number(number);
  if (!tafsirCache.has(n)) {
    const promise = request('/tafsir/' + n).then(data => data.tafsir || [])
      .catch(error => {
        tafsirCache.delete(n);
        throw error;
      });
    tafsirCache.set(n, promise);
  }
  return tafsirCache.get(n);
}
