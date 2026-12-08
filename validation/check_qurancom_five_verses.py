#!/usr/bin/env python3
"""Cross-check the five residual verses against Quran.com API; read-only."""
import json
import urllib.parse
import urllib.request

KEYS = ["2:181", "8:6", "12:39", "12:41", "13:37"]
BASE = "https://api.quran.com/api/v4/verses/by_key/"

def fetch(key):
    query = urllib.parse.urlencode({"fields": "text_uthmani"})
    url = BASE + key + "?" + query
    req = urllib.request.Request(url, headers={"User-Agent": "QuranPremium-TextValidation/1.0"})
    with urllib.request.urlopen(req, timeout=30) as response:
        data = json.load(response)
    verse = data.get("verse", data)
    return verse.get("text_uthmani") or verse.get("text") or "(field text not returned)"

def main():
    print("PEMBANDING KETIGA: QURAN.COM API (text_uthmani)")
    for key in KEYS:
        print(f"\n{key}")
        try:
            print(fetch(key))
        except Exception as exc:
            print("GAGAL MENGAMBIL DATA:", type(exc).__name__, str(exc))
    print("\nCatatan: hasil Quran.com adalah pembanding tambahan, bukan penetapan hukum bacaan. Cocokkan perbedaan yang tersisa dengan mushaf cetak/rujukan resmi sebelum mengubah sumber aplikasi.")

if __name__ == "__main__":
    main()
