#!/usr/bin/env python3
# Pemeriksaan menyeluruh teks Arab eQuran.id API v2 terhadap Tanzil Uthmani.
# Hanya menghasilkan laporan; tidak mengubah kode aplikasi atau data sumber.
import json, time, urllib.request, unicodedata
from pathlib import Path
from datetime import datetime

BASE = "https://equran.id/api/v2"
TANZIL = Path("validation/tanzil-uthmani.txt")
OUT = Path("validation/hasil-perbandingan-equran-v2/hasil-perbandingan-equran-v2.txt")
OUT.parent.mkdir(parents=True, exist_ok=True)

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "QuranPremium-TextValidation/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))

def load_tanzil(path):
    rows = {}
    for raw in path.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split("|", 2)
        if len(parts) == 3:
            s, a, text = parts
            rows[(int(s), int(a))] = text
    return rows

def strip_bom_tatweel(s):
    return s.replace("\ufeff", "").replace("\u0640", "")

def skeleton(s):
    # Diagnostik kasar saja, bukan penetapan rasm/teks yang benar.
    return "".join(c for c in strip_bom_tatweel(s)
                   if not (unicodedata.category(c) == "Mn" and c not in ("\u0654", "\u0655")))

lines = [
    "LAPORAN PERBANDINGAN TEKS ARAB eQURAN.ID API V2 vs TANZIL UTHMANI",
    "QURAN PREMIUM - VALIDASI SAJA, TIDAK MENGUBAH APLIKASI",
    "Waktu: " + datetime.now().isoformat(),
    "=" * 78,
]
if not TANZIL.exists():
    raise SystemExit("File acuan tidak ditemukan: " + str(TANZIL))
ref = load_tanzil(TANZIL)
api = {}
surah_errors = []
surah_counts = []
for s in range(1, 115):
    url = f"{BASE}/surat/{s}"
    try:
        payload = fetch(url)
        if payload.get("code") != 200:
            raise ValueError("API code bukan 200: " + repr(payload.get("code")))
        data = payload.get("data") or {}
        ayat = data.get("ayat")
        if not isinstance(ayat, list):
            raise ValueError("Struktur data.data.ayat tidak ditemukan")
        count = 0
        for item in ayat:
            n = item.get("nomorAyat")
            txt = item.get("teksArab")
            if not isinstance(n, int) or not isinstance(txt, str):
                raise ValueError("Field nomorAyat/teksArab tidak sesuai")
            key = (s, n)
            if key in api:
                raise ValueError("Nomor ayat duplikat: " + str(key))
            api[key] = txt
            count += 1
        surah_counts.append((s, data.get("namaLatin", ""), data.get("jumlahAyat"), count))
    except Exception as e:
        surah_errors.append((s, str(e)))
    time.sleep(0.12)

missing_api = sorted(set(ref) - set(api))
extra_api = sorted(set(api) - set(ref))
same_exact, same_nfc, same_basic, same_skeleton = [], [], [], []
diffs = []
for key in sorted(set(ref) & set(api)):
    a, b = ref[key], api[key]
    if a == b:
        same_exact.append(key)
    if unicodedata.normalize("NFC", a) == unicodedata.normalize("NFC", b):
        same_nfc.append(key)
    if strip_bom_tatweel(a) == strip_bom_tatweel(b):
        same_basic.append(key)
    if skeleton(a) == skeleton(b):
        same_skeleton.append(key)
    if a != b:
        diffs.append((key, a, b))

lines += [
    "",
    "RINGKASAN",
    f"Total ayat pada Tanzil: {len(ref)}",
    f"Total ayat diterima dari API: {len(api)}",
    f"Jumlah surah berhasil: {len(surah_counts)} dari 114",
    f"Surah gagal diambil: {len(surah_errors)}",
    f"Ayat hanya ada di Tanzil: {len(missing_api)}",
    f"Ayat hanya ada di eQuran v2: {len(extra_api)}",
    f"Sama persis Unicode: {len(same_exact)}",
    f"Sama setelah NFC: {len(same_nfc)}",
    f"Sama setelah BOM dan tatweel diabaikan: {len(same_basic)}",
    f"Sama pada skeleton diagnostik: {len(same_skeleton)}",
    f"Ayat dengan perbedaan teks mentah: {len(diffs)}",
    "",
    "CATATAN: kesamaan/ketidaksamaan teknis bukan penetapan kebenaran mushaf.",
    "Normalisasi skeleton hanya diagnostik kasar dan dapat menyembunyikan tanda penting.",
    "",
    "JUMLAH AYAT PER SURAH (acuan vs API)",
]
for s, name, expected, got in surah_counts:
    status = "OK" if expected == got else "PERIKSA"
    lines.append(f"{s:03d} | {name} | acuan={expected} | API={got} | {status}")
if surah_errors:
    lines += ["", "KESALAHAN PENGAMBILAN SURAH"]
    lines += [f"{s:03d}: {err}" for s, err in surah_errors]
if missing_api:
    lines += ["", "AYAT HILANG DARI API"] + [f"{s}:{a}" for s,a in missing_api]
if extra_api:
    lines += ["", "AYAT TAMBAHAN DI API"] + [f"{s}:{a}" for s,a in extra_api]
lines += ["", "=" * 78, "DAFTAR SELURUH PERBEDAAN TEKS", "=" * 78]
for (s,a), t, q in diffs:
    lines += [
        "",
        f"AYAT {s}:{a}",
        "TANZIL : " + t,
        "eQURAN : " + q,
        "NFC SAMA: " + str(unicodedata.normalize("NFC", t) == unicodedata.normalize("NFC", q)),
        "TANPA BOM/TATWEEL SAMA: " + str(strip_bom_tatweel(t) == strip_bom_tatweel(q)),
        "SKELETON SAMA: " + str(skeleton(t) == skeleton(q)),
    ]
lines += ["", "=" * 78, "AKHIR LAPORAN"]
OUT.write_text("\n".join(lines), encoding="utf-8")
print("PEMERIKSAAN SELESAI")
print("File laporan:", OUT)
print("Ukuran:", OUT.stat().st_size, "bytes")
print("Surah berhasil:", len(surah_counts), "/114")
print("Ayat API:", len(api), "| Perbedaan mentah:", len(diffs))
print("Silakan upload file laporan tersebut ke GitHub.")
