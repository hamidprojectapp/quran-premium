#!/usr/bin/env python3
"""Diagnostic only: classify Quran Uthmani text differences without changing app data."""
import json
import unicodedata
import urllib.request
from pathlib import Path

REF = Path(__file__).with_name("tanzil-uthmani.txt")
URL = "https://api.alquran.cloud/v1/quran/quran-uthmani"

def load_ref():
    result = {}
    for raw in REF.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        s, a, text = line.split("|", 2)
        result[(int(s), int(a))] = text
    return result

def load_api():
    req = urllib.request.Request(URL, headers={"User-Agent": "QuranPremium-TextValidation/1.0"})
    with urllib.request.urlopen(req, timeout=60) as response:
        payload = json.load(response)
    return {(int(s["number"]), int(a["numberInSurah"])): a["text"]
            for s in payload["data"]["surahs"] for a in s["ayahs"]}

def display_normalize(text):
    # Remove only transport BOM and U+0640 tatweel used for mark positioning.
    return text.replace("\ufeff", "").replace("\u0640", "")

def main():
    ref, api = load_ref(), load_api()
    common = sorted(set(ref) & set(api))
    exact = [k for k in common if ref[k] == api[k]]
    display_equal = [k for k in common if display_normalize(ref[k]) == display_normalize(api[k])]
    residual = [k for k in common if display_normalize(ref[k]) != display_normalize(api[k])]
    print(f"Ayat dibandingkan: {len(common)}")
    print(f"Sama persis awal: {len(exact)}")
    print(f"Sama setelah BOM dan tatweel U+0640 diabaikan: {len(display_equal)}")
    print(f"Masih berbeda setelah pemeriksaan tampilan: {len(residual)}")
    print("\nContoh sisa perbedaan (maks. 20):")
    for s, a in residual[:20]:
        print(f"\n{s}:{a}")
        print("TANZIL:", ref[(s,a)])
        print("API   :", api[(s,a)])
        left = sorted({f"U+{ord(c):04X} {unicodedata.name(c, 'UNKNOWN')}" for c in ref[(s,a)] if c not in api[(s,a)]})
        right = sorted({f"U+{ord(c):04X} {unicodedata.name(c, 'UNKNOWN')}" for c in api[(s,a)] if c not in ref[(s,a)]})
        if left: print("Karakter khusus TANZIL:", "; ".join(left[:8]))
        if right: print("Karakter khusus API   :", "; ".join(right[:8]))
    print("\nCatatan: ini diagnosis karakter, bukan penetapan bahwa salah satu mushaf benar/salah.")
if __name__ == "__main__":
    main()
