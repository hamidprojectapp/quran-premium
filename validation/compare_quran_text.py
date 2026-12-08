#!/usr/bin/env python3
"""Compare AlQuran Cloud quran-uthmani with the Tanzil Uthmani reference.

Run from repository root:
  python3 validation/compare_quran_text.py

This is a read-only validation utility. It does not modify application data.
"""
from __future__ import annotations

import json
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

REFERENCE = Path(__file__).with_name("tanzil-uthmani.txt")
API_URL = "https://api.alquran.cloud/v1/quran/quran-uthmani"
EXPECTED_AYAHS = 6236
EXPECTED_SURAHS = 114


def load_tanzil(path: Path) -> dict[tuple[int, int], str]:
    verses: dict[tuple[int, int], str] = {}
    for line_no, raw in enumerate(path.read_text(encoding="utf-8-sig").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split("|", 2)
        if len(parts) != 3:
            raise ValueError(f"Format tidak dikenali pada baris {line_no}: {line[:80]}")
        surah, ayah, text = parts
        key = (int(surah), int(ayah))
        if key in verses:
            raise ValueError(f"Nomor ayat ganda di file Tanzil: {key[0]}:{key[1]}")
        verses[key] = text
    return verses


def load_api() -> dict[tuple[int, int], str]:
    request = urllib.request.Request(
        API_URL,
        headers={"User-Agent": "QuranPremium-TextValidation/1.0"},
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        payload = json.load(response)
    if payload.get("code") != 200:
        raise RuntimeError(f"AlQuran Cloud API gagal: {payload.get('status')}")
    verses: dict[tuple[int, int], str] = {}
    for surah in payload["data"]["surahs"]:
        for ayah in surah["ayahs"]:
            verses[(int(surah["number"]), int(ayah["numberInSurah"]))] = ayah["text"]
    return verses


def main() -> int:
    if not REFERENCE.is_file():
        print(f"File pembanding tidak ditemukan: {REFERENCE}")
        return 2

    print("Membaca file Tanzil Uthmani...")
    tanzil = load_tanzil(REFERENCE)
    print(f"Data Tanzil: {len(tanzil)} ayat, {len({s for s, _ in tanzil})} surah")

    print("Mengambil teks quran-uthmani dari AlQuran Cloud API...")
    try:
        api = load_api()
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError, RuntimeError) as exc:
        print(f"GAGAL mengambil/membaca API: {exc}")
        print("Pastikan Codespaces memiliki koneksi internet, lalu jalankan ulang.")
        return 2

    print(f"Data API: {len(api)} ayat, {len({s for s, _ in api})} surah")
    keys = sorted(set(tanzil) | set(api))
    missing_api = sorted(set(tanzil) - set(api))
    missing_tanzil = sorted(set(api) - set(tanzil))
    exact = []
    nfc_only = []
    different = []

    for key in keys:
        if key not in tanzil or key not in api:
            continue
        left, right = tanzil[key], api[key]
        if left == right:
            exact.append(key)
        elif unicodedata.normalize("NFC", left) == unicodedata.normalize("NFC", right):
            nfc_only.append(key)
        else:
            different.append((key, left, right))

    print("\n=== RINGKASAN VALIDASI ===")
    print(f"Jumlah Tanzil sesuai target 6.236: {'YA' if len(tanzil) == EXPECTED_AYAHS else 'TIDAK'}")
    print(f"Jumlah API sesuai target 6.236: {'YA' if len(api) == EXPECTED_AYAHS else 'TIDAK'}")
    print(f"Ayat hanya ada di Tanzil: {len(missing_api)}")
    print(f"Ayat hanya ada di API: {len(missing_tanzil)}")
    print(f"Sama persis (karakter demi karakter): {len(exact)}")
    print(f"Sama setelah normalisasi Unicode NFC: {len(nfc_only)}")
    print(f"Perbedaan teks yang perlu ditinjau: {len(different)}")

    if missing_api:
        print("\nAyat yang tidak ditemukan di API (maks. 30):", missing_api[:30])
    if missing_tanzil:
        print("\nAyat tambahan di API (maks. 30):", missing_tanzil[:30])
    if different:
        print("\nContoh perbedaan teks (maks. 30):")
        for (surah, ayah), ref, live in different[:30]:
            print(f"\n{surah}:{ayah}")
            print(f"TANZIL: {ref}")
            print(f"API   : {live}")
    if nfc_only:
        print("\nContoh perbedaan encoding yang setara setelah NFC (maks. 10):")
        for key in nfc_only[:10]:
            print(f"{key[0]}:{key[1]}")

    if len(tanzil) == EXPECTED_AYAHS and len(api) == EXPECTED_AYAHS and not missing_api and not missing_tanzil and not different and not nfc_only:
        print("\nHASIL: Seluruh teks cocok persis.")
        return 0
    if not missing_api and not missing_tanzil and not different and nfc_only:
        print("\nHASIL: Tidak ada perbedaan setelah NFC; ada variasi encoding Unicode.")
        return 0
    print("\nHASIL: Ditemukan perbedaan atau data belum lengkap. Jangan ubah teks aplikasi otomatis.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
