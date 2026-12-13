#!/usr/bin/env python3
"""Create a read-only plain-text report of Tanzil vs AlQuran Cloud residuals."""
import json
import unicodedata
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
REF = BASE / "tanzil-uthmani.txt"
API_URL = "https://api.alquran.cloud/v1/quran/quran-uthmani"
OUT = BASE / "residual-uthmani-detail.txt"

def load_tanzil():
    data = {}
    for raw in REF.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        s, a, text = line.split("|", 2)
        data[(int(s), int(a))] = text
    return data

def load_api():
    req = urllib.request.Request(API_URL, headers={"User-Agent": "QuranPremium-TextValidation/1.0"})
    with urllib.request.urlopen(req, timeout=90) as response:
        payload = json.load(response)
    return {(int(s["number"]), int(a["numberInSurah"])): a["text"]
            for s in payload["data"]["surahs"] for a in s["ayahs"]}

def display_normalize(text):
    return text.replace("\ufeff", "").replace("\u0640", "")

def char_summary(text):
    chars = sorted(set(text), key=ord)
    return " ; ".join(
        f"U+{ord(ch):04X} {unicodedata.name(ch, 'UNKNOWN')}"
        for ch in chars
    )

def main():
    ref, api = load_tanzil(), load_api()
    keys = sorted(set(ref) & set(api))
    residual = [key for key in keys if display_normalize(ref[key]) != display_normalize(api[key])]
    with OUT.open("w", encoding="utf-8") as f:
        f.write("LAPORAN PERBEDAAN TEKS UTSMANI\n")
        f.write(f"Total ayat diperiksa: {len(keys)}\n")
        f.write(f"Sisa perbedaan: {len(residual)}\n")
        f.write("=" * 72 + "\n")
        for s, a in residual:
            f.write(f"\nAYAT {s}:{a}\n")
            f.write(f"TANZIL        : {ref[(s,a)]}\n")
            f.write(f"ALQURAN CLOUD : {api[(s,a)]}\n")
            f.write(f"Karakter Tanzil: {char_summary(ref[(s,a)])}\n")
            f.write(f"Karakter API   : {char_summary(api[(s,a)])}\n")
            f.write("-" * 72 + "\n")
    print(f"Total ayat diperiksa: {len(keys)}")
    print(f"Sisa perbedaan: {len(residual)}")
    print(f"Laporan teks biasa: {OUT}")

if __name__ == "__main__":
    main()
