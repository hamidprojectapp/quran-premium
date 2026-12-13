#!/usr/bin/env python3
"""Coarse letter/word diagnostic for the 308 Uthmani text residuals.

Read-only: fetches public Quran text and writes a TXT report only.
It does not modify Quran Premium app data or source text.
"""
import json
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
REF_FILE = BASE / "tanzil-uthmani.txt"
ALQURAN_URL = "https://api.alquran.cloud/v1/quran/quran-uthmani"
QURANCOM_BASE = "https://api.quran.com/api/v4/verses/by_chapter/"
OUT = BASE / "uthmani-letter-diagnostic.txt"

def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "QuranPremium-Validation/1.0"})
    with urllib.request.urlopen(req, timeout=90) as response:
        return json.load(response)

def load_tanzil():
    data = {}
    for raw in REF_FILE.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        s, a, text = line.split("|", 2)
        data[(int(s), int(a))] = text
    return data

def load_alquran():
    payload = get_json(ALQURAN_URL)
    return {(int(s["number"]), int(a["numberInSurah"])): a["text"]
            for s in payload["data"]["surahs"] for a in s["ayahs"]}

def load_qurancom():
    data = {}
    for surah in range(1, 115):
        query = urllib.parse.urlencode({"fields": "text_uthmani", "per_page": 300, "page": 1})
        payload = get_json(f"{QURANCOM_BASE}{surah}?{query}")
        for verse in payload.get("verses", []):
            key = verse.get("verse_key", "")
            if ":" in key and verse.get("text_uthmani") is not None:
                s, a = key.split(":", 1)
                data[(int(s), int(a))] = verse["text_uthmani"]
        time.sleep(0.12)
    return data

def basic(text):
    return text.replace("\ufeff", "").replace("\u0640", "")

def letter_skeleton(text):
    """Coarse diagnostic only: remove combining marks except combining hamza."""
    kept = []
    for char in basic(text):
        if unicodedata.category(char) == "Mn" and char not in ("\u0654", "\u0655"):
            continue
        kept.append(char)
    return "".join(kept)

def words(text):
    return [part for part in basic(text).split() if part]

def first_difference(left, right):
    for index, (a, b) in enumerate(zip(left, right)):
        if a != b:
            return index, f"U+{ord(a):04X} {unicodedata.name(a, 'UNKNOWN')}", f"U+{ord(b):04X} {unicodedata.name(b, 'UNKNOWN')}"
    if len(left) != len(right):
        a = left[len(right)] if len(left) > len(right) else None
        b = right[len(left)] if len(right) > len(left) else None
        return min(len(left), len(right)), repr(a), repr(b)
    return None

def main():
    tanzil = load_tanzil()
    api = load_alquran()
    qcom = load_qurancom()
    keys = sorted(k for k in set(tanzil) & set(api)
                  if basic(tanzil[k]) != basic(api[k]))

    stats = {
        "TIGA SUMBER SAMA PADA SKELETON HURUF (diagnostik kasar)": 0,
        "TANZIL = QURAN.COM PADA SKELETON": 0,
        "TANZIL = ALQURAN CLOUD PADA SKELETON": 0,
        "ALQURAN CLOUD = QURAN.COM PADA SKELETON": 0,
        "SKELETON KETIGANYA TIDAK SAMA": 0,
        "JUMLAH KATA BERBEDA ANTAR SUMBER": 0,
        "DATA QURAN.COM TIDAK ADA": 0,
    }
    rows = []
    for key in keys:
        t, a, q = tanzil[key], api[key], qcom.get(key)
        if q is None:
            stats["DATA QURAN.COM TIDAK ADA"] += 1
            category = "QURAN.COM TIDAK ADA"
            sk = None
        else:
            st, sa, sq = map(letter_skeleton, (t, a, q))
            if st == sa == sq:
                stats["TIGA SUMBER SAMA PADA SKELETON HURUF (diagnostik kasar)"] += 1
                category = "SKELETON SAMA DI KETIGA SUMBER"
            elif st == sq:
                stats["TANZIL = QURAN.COM PADA SKELETON"] += 1
                category = "SKELETON TANZIL = QURAN.COM"
            elif st == sa:
                stats["TANZIL = ALQURAN CLOUD PADA SKELETON"] += 1
                category = "SKELETON TANZIL = ALQURAN CLOUD"
            elif sa == sq:
                stats["ALQURAN CLOUD = QURAN.COM PADA SKELETON"] += 1
                category = "SKELETON ALQURAN CLOUD = QURAN.COM"
            else:
                stats["SKELETON KETIGANYA TIDAK SAMA"] += 1
                category = "SKELETON KETIGANYA BERBEDA"
            sk = (st, sa, sq)

        word_counts = [len(words(x)) for x in (t, a, q)] if q is not None else [len(words(t)), len(words(a)), None]
        if len(set(word_counts)) > 1:
            stats["JUMLAH KATA BERBEDA ANTAR SUMBER"] += 1
        rows.append((key, category, t, a, q, word_counts, sk))

    with OUT.open("w", encoding="utf-8") as f:
        f.write("DIAGNOSTIK SUSUNAN HURUF — 308 AYAT RESIDUAL UTHMANI\n")
        f.write("Sifat: pemeriksaan kasar, bukan penetapan teks yang benar.\n")
        f.write("Skeleton menghapus tanda combining Mn kecuali U+0654/U+0655 (hamzah), serta BOM/tatweel.\n")
        f.write("Karena sebagian tanda kecil Al-Qur'an ikut diabaikan pada skeleton, kesamaan skeleton TIDAK membuktikan kesamaan rasm/tanda baca atau kebenaran mushaf.\n")
        f.write(f"Total ayat residual diperiksa: {len(keys)}\n\n")
        for label, count in stats.items():
            f.write(f"{label}: {count}\n")
        f.write("\n" + "=" * 88 + "\n")
        for key, category, t, a, q, wc, sk in rows:
            f.write(f"\nAYAT {key[0]}:{key[1]} — {category}\n")
            f.write(f"Jumlah kata [Tanzil, API, Quran.com]: {wc}\n")
            f.write(f"TANZIL        : {t}\n")
            f.write(f"ALQURAN CLOUD : {a}\n")
            f.write(f"QURAN.COM     : {q if q is not None else '[tidak ditemukan]'}\n")
            if sk is not None and category == "SKELETON KETIGANYA BERBEDA":
                st, sa, sq = sk
                f.write(f"SKELETON TANZIL        : {st}\n")
                f.write(f"SKELETON ALQURAN CLOUD : {sa}\n")
                f.write(f"SKELETON QURAN.COM     : {sq}\n")
                f.write(f"SELISIH PERTAMA Tanzil/API: {first_difference(st, sa)}\n")
                f.write(f"SELISIH PERTAMA Tanzil/Quran.com: {first_difference(st, sq)}\n")
            f.write("-" * 88 + "\n")
    print(f"AYAT RESIDUAL DIPERIKSA: {len(keys)}")
    for label, count in stats.items():
        print(f"{label}: {count}")
    print(f"LAPORAN TXT: {OUT}")

if __name__ == "__main__":
    main()
