#!/usr/bin/env python3
"""Compare the 308 Tanzil/AlQuran Cloud residual ayat with Quran.com text_uthmani.
Read-only diagnostic. It never changes Quran Premium app data.
"""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
REF_FILE = BASE / "tanzil-uthmani.txt"
ALQURAN_URL = "https://api.alquran.cloud/v1/quran/quran-uthmani"
QURANCOM_BASE = "https://api.quran.com/api/v4/verses/by_chapter/"
OUT = BASE / "qurancom-residual-check.txt"

def load_tanzil():
    out = {}
    for raw in REF_FILE.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        s, a, text = line.split("|", 2)
        out[(int(s), int(a))] = text
    return out

def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "QuranPremium-Validation/1.0"})
    with urllib.request.urlopen(req, timeout=90) as response:
        return json.load(response)

def load_alquran():
    payload = get_json(ALQURAN_URL)
    return {(int(s["number"]), int(a["numberInSurah"])): a["text"]
            for s in payload["data"]["surahs"] for a in s["ayahs"]}

def load_qurancom():
    out = {}
    for surah in range(1, 115):
        query = urllib.parse.urlencode({"fields": "text_uthmani", "per_page": 300, "page": 1})
        payload = get_json(f"{QURANCOM_BASE}{surah}?{query}")
        verses = payload.get("verses", [])
        for verse in verses:
            key = verse.get("verse_key", "")
            if ":" in key and verse.get("text_uthmani") is not None:
                s, a = key.split(":", 1)
                out[(int(s), int(a))] = verse["text_uthmani"]
        time.sleep(0.12)
    return out

def norm(text):
    return text.replace("\ufeff", "").replace("\u0640", "")

def main():
    tanzil = load_tanzil()
    api = load_alquran()
    qcom = load_qurancom()
    keys = sorted(set(tanzil) & set(api))
    residual = [k for k in keys if norm(tanzil[k]) != norm(api[k])]
    counts = {"QURANCOM SAMA DENGAN TANZIL": 0,
              "QURANCOM SAMA DENGAN ALQURAN CLOUD": 0,
              "QURANCOM BERBEDA DARI KEDUANYA": 0,
              "DATA QURANCOM TIDAK DITEMUKAN": 0}
    rows = []
    for key in residual:
        q = qcom.get(key)
        if q is None:
            label = "DATA QURANCOM TIDAK DITEMUKAN"
        elif norm(q) == norm(tanzil[key]):
            label = "QURANCOM SAMA DENGAN TANZIL"
        elif norm(q) == norm(api[key]):
            label = "QURANCOM SAMA DENGAN ALQURAN CLOUD"
        else:
            label = "QURANCOM BERBEDA DARI KEDUANYA"
        counts[label] += 1
        rows.append((key, label, q))

    with OUT.open("w", encoding="utf-8") as f:
        f.write("PEMERIKSAAN PEMBANDING KETIGA: QURAN.COM text_uthmani\n")
        f.write("Normalisasi diagnostik hanya mengabaikan BOM dan tatweel. Teks asli tidak diubah.\n")
        f.write(f"Total ayat residual diperiksa: {len(residual)}\n")
        for label, count in counts.items():
            f.write(f"{label}: {count}\n")
        f.write("\n" + "=" * 72 + "\n")
        for key, label, q in rows:
            f.write(f"\nAYAT {key[0]}:{key[1]} — {label}\n")
            f.write(f"TANZIL        : {tanzil[key]}\n")
            f.write(f"ALQURAN CLOUD : {api[key]}\n")
            f.write(f"QURAN.COM     : {q if q is not None else '[tidak ditemukan]'}\n")
            f.write("-" * 72 + "\n")
    print(f"AYAT RESIDUAL DIPERIKSA: {len(residual)}")
    for label, count in counts.items():
        print(f"{label}: {count}")
    print(f"LAPORAN TXT: {OUT}")

if __name__ == "__main__":
    main()
