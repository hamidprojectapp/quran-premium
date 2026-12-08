#!/usr/bin/env python3
"""Classify residual Unicode differences between Tanzil and AlQuran Cloud.

Read-only diagnostic. It never edits Quran text or application files.
Run: python3 validation/classify_uthmani_differences.py
"""
import difflib
import json
import unicodedata
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

REF = Path(__file__).with_name("tanzil-uthmani.txt")
URL = "https://api.alquran.cloud/v1/quran/quran-uthmani"


def load_ref():
    data = {}
    for raw in REF.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        s, a, text = line.split("|", 2)
        data[(int(s), int(a))] = text
    return data


def load_api():
    req = urllib.request.Request(URL, headers={"User-Agent": "QuranPremium-TextValidation/1.0"})
    with urllib.request.urlopen(req, timeout=60) as response:
        payload = json.load(response)
    if payload.get("code") != 200:
        raise RuntimeError("AlQuran Cloud API tidak mengembalikan status 200")
    return {(int(s["number"]), int(a["numberInSurah"])): a["text"]
            for s in payload["data"]["surahs"] for a in s["ayahs"]}


def clean_transport(text):
    # Hanya mengabaikan BOM dan tatweel yang sebelumnya sudah diidentifikasi.
    return text.replace("\ufeff", "").replace("\u0640", "")


def char_desc(ch):
    return f"U+{ord(ch):04X} {unicodedata.name(ch, 'UNKNOWN')} [{unicodedata.category(ch)}]"


def classify(left, right):
    left, right = clean_transport(left), clean_transport(right)
    categories = set()
    changes = []
    matcher = difflib.SequenceMatcher(a=left, b=right, autojunk=False)
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        a, b = left[i1:i2], right[j1:j2]
        chars = a + b
        kinds = set()
        for ch in chars:
            cat = unicodedata.category(ch)
            if cat.startswith("L"):
                kinds.add("HURUF")
            elif cat.startswith("M"):
                kinds.add("TANDA")
            elif ch.isspace():
                kinds.add("SPASI")
            else:
                kinds.add("SIMBOL/LAINNYA")
        categories.update(kinds)
        changes.append((a, b))
    if not categories:
        label = "SAMA"
    elif categories == {"TANDA"}:
        label = "TANDA/HARAKAT"
    elif "HURUF" in categories:
        label = "MENGANDUNG PERBEDAAN HURUF"
    else:
        label = "SIMBOL/SPASI/LAINNYA"
    return label, changes


def main():
    ref, api = load_ref(), load_api()
    common = sorted(set(ref) & set(api))
    residual = []
    summary = Counter()
    changed_chars = defaultdict(Counter)

    for key in common:
        if clean_transport(ref[key]) == clean_transport(api[key]):
            continue
        label, changes = classify(ref[key], api[key])
        summary[label] += 1
        residual.append((key, label, changes))
        for a, b in changes:
            for ch in a:
                changed_chars[label][("TANZIL", char_desc(ch))] += 1
            for ch in b:
                changed_chars[label][("API", char_desc(ch))] += 1

    print("=== RINGKASAN KLASIFIKASI ===")
    print(f"Total ayat dengan nomor sama: {len(common)}")
    print(f"Ayat masih berbeda setelah mengabaikan BOM dan tatweel: {len(residual)}")
    for label in ("TANDA/HARAKAT", "MENGANDUNG PERBEDAAN HURUF", "SIMBOL/SPASI/LAINNYA"):
        print(f"{label}: {summary[label]} ayat")

    print("\n=== KARAKTER YANG PALING SERING TERLIBAT ===")
    for label in ("TANDA/HARAKAT", "MENGANDUNG PERBEDAAN HURUF", "SIMBOL/SPASI/LAINNYA"):
        if not changed_chars[label]:
            continue
        print(f"\n[{label}]")
        for (source, desc), count in changed_chars[label].most_common(20):
            print(f"{source}: {desc} — {count} kemunculan")

    print("\n=== DAFTAR SELURUH AYAT YANG MASIH BERBEDA ===")
    for (s, a), label, changes in residual:
        print(f"\n{s}:{a} — {label}")
        for old, new in changes:
            old_desc = ", ".join(char_desc(c) for c in old) or "(kosong)"
            new_desc = ", ".join(char_desc(c) for c in new) or "(kosong)"
            print(f"  TANZIL: {old!r} -> {old_desc}")
            print(f"  API   : {new!r} -> {new_desc}")

    print("\nCATATAN PENTING:")
    print("- Klasifikasi otomatis ini hanya penyaringan teknis Unicode, bukan fatwa atau penetapan Mushaf yang benar.")
    print("- Label 'mengandung perbedaan huruf' perlu ditinjau manual; bisa juga akibat cara SequenceMatcher memasangkan tanda.")
    print("- Tidak ada teks sumber atau file aplikasi yang diubah.")


if __name__ == "__main__":
    main()
