#!/usr/bin/env python3
"""Audit skema eQuran.id API v2 untuk Quran Premium.
Hanya membaca API dan membuat laporan; tidak mengubah kode/data aplikasi."""
import json
import time
import urllib.request
from collections import defaultdict, Counter
from datetime import datetime
from pathlib import Path

BASE = "https://equran.id/api/v2"
OUT = Path("validation/hasil-audit-skema-equran-v2.txt")
HEADERS = {"User-Agent": "QuranPremium-SchemaAudit/1.0"}

def fetch(path):
    req = urllib.request.Request(BASE + path, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))

def type_name(value):
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, int):
        return "integer"
    if isinstance(value, float):
        return "number"
    if isinstance(value, str):
        return "string"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"
    return type(value).__name__

lines = [
    "AUDIT SKEMA eQURAN.ID API V2 - QURAN PREMIUM",
    "Waktu: " + datetime.now().isoformat(),
    "Mode: pemeriksaan baca-saja; tidak mengubah kode aplikasi.",
    "=" * 78,
]
errors = []
try:
    listing = fetch("/surat")
    if listing.get("code") != 200 or not isinstance(listing.get("data"), list):
        raise ValueError("Respons /surat tidak sesuai")
    surahs = listing["data"]
except Exception as exc:
    raise SystemExit("Gagal mengambil /surat: " + repr(exc))

lines += ["", "1. ENDPOINT DAFTAR SURAH", f"Jumlah entri: {len(surahs)}",
          "Field dan tipe pada objek surah:"]
meta_types = defaultdict(Counter)
for item in surahs:
    for key, value in item.items():
        meta_types[key][type_name(value)] += 1
for key in sorted(meta_types):
    lines.append(f"- {key}: " + ", ".join(f"{t}={n}" for t,n in sorted(meta_types[key].items())))
lines += ["", "Contoh metadata surah pertama:", json.dumps(surahs[0], ensure_ascii=False, indent=2)]

ayah_types = defaultdict(Counter)
ayah_presence = Counter()
data_types = defaultdict(Counter)
audio_types = defaultdict(Counter)
sample_ayah = {}
surah_results = []
total_ayah = 0
for expected_number in range(1, 115):
    try:
        payload = fetch(f"/surat/{expected_number}")
        if payload.get("code") != 200 or not isinstance(payload.get("data"), dict):
            raise ValueError("Respons code/data tidak sesuai")
        data = payload["data"]
        for key, value in data.items():
            data_types[key][type_name(value)] += 1
        ayat = data.get("ayat")
        if not isinstance(ayat, list):
            raise ValueError("data.ayat bukan array")
        actual_number = data.get("nomor", expected_number)
        declared_count = data.get("jumlahAyat")
        surah_results.append((expected_number, data.get("namaLatin", ""), declared_count, len(ayat)))
        for index, item in enumerate(ayat):
            total_ayah += 1
            for key, value in item.items():
                ayah_presence[key] += 1
                ayah_types[key][type_name(value)] += 1
            if expected_number == 1 and index == 0:
                sample_ayah["Al-Fatihah 1"] = item
            if expected_number == 2 and index == 0:
                sample_ayah["Al-Baqarah 1"] = item
            if expected_number == 9 and index == 0:
                sample_ayah["At-Taubah 1"] = item
            audio = item.get("audio")
            if isinstance(audio, dict):
                for key, value in audio.items():
                    audio_types[key][type_name(value)] += 1
        time.sleep(0.10)
    except Exception as exc:
        errors.append((expected_number, repr(exc)))

lines += ["", "2. FIELD OBJEK data PADA /surat/{nomor}"]
for key in sorted(data_types):
    lines.append(f"- {key}: " + ", ".join(f"{t}={n}" for t,n in sorted(data_types[key].items())))
lines += ["", "3. FIELD OBJEK AYAT (agregat seluruh surah)",
          f"Total ayat yang terbaca: {total_ayah}"]
for key in sorted(ayah_types):
    lines.append(f"- {key}: hadir={ayah_presence[key]}/{total_ayah}; " +
                 ", ".join(f"{t}={n}" for t,n in sorted(ayah_types[key].items())))
lines += ["", "4. FIELD AUDIO PER AYAT"]
if audio_types:
    for key in sorted(audio_types):
        lines.append(f"- {key}: " + ", ".join(f"{t}={n}" for t,n in sorted(audio_types[key].items())))
else:
    lines.append("Tidak ditemukan objek audio berbentuk object pada ayat yang diperiksa.")
lines += ["", "5. CONTOH OBJEK AYAT"]
for label, item in sample_ayah.items():
    lines += ["", label, json.dumps(item, ensure_ascii=False, indent=2)]
lines += ["", "6. PEMERIKSAAN JUMLAH AYAT PER SURAH"]
for number, name, declared, actual in surah_results:
    status = "OK" if declared == actual else "PERIKSA"
    lines.append(f"{number:03d} | {name} | jumlahAyat={declared} | data.ayat={actual} | {status}")
lines += ["", f"Jumlah surah berhasil: {len(surah_results)}/114",
          f"Jumlah ayat terbaca: {total_ayah}"]
if errors:
    lines += ["", "7. KESALAHAN ENDPOINT"]
    lines += [f"{number:03d}: {message}" for number, message in errors]
else:
    lines += ["", "7. KESALAHAN ENDPOINT", "Tidak ada."]
lines += ["", "CATATAN:", "- Field yang tidak muncul pada respons tidak boleh dianggap tersedia.",
          "- Audit ini tidak menetapkan kebenaran teks mushaf; hanya memetakan struktur API.",
          "- Tidak ada data yang ditambahkan, dinormalisasi, atau diubah.",
          "", "=" * 78, "AKHIR LAPORAN"]
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("\n".join(lines), encoding="utf-8")
print("AUDIT SELESAI")
print("File:", OUT)
print("Surah:", len(surah_results), "/114")
print("Ayat:", total_ayah)
print("Kesalahan:", len(errors))
