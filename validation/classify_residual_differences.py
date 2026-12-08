#!/usr/bin/env python3
"""Classify residual Tanzil vs AlQuran Cloud Uthmani differences; never edits app data."""
import difflib
import json
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

REF = Path(__file__).with_name("tanzil-uthmani.txt")
URL = "https://api.alquran.cloud/v1/quran/quran-uthmani"
HAMZA = {"\u0654", "\u0621"}  # hamza-above mark vs standalone hamza
SMALL_YEH = {"\u06e7", "\u06e6"}  # small high yeh vs small yeh

def load_ref():
    out = {}
    for raw in REF.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        s, a, text = line.split("|", 2)
        out[(int(s), int(a))] = text
    return out

def load_api():
    req = urllib.request.Request(URL, headers={"User-Agent": "QuranPremium-TextValidation/1.0"})
    with urllib.request.urlopen(req, timeout=60) as response:
        data = json.load(response)["data"]["surahs"]
    return {(int(s["number"]), int(a["numberInSurah"])): a["text"]
            for s in data for a in s["ayahs"]}

def norm(s):
    return s.replace("\ufeff", "").replace("\u0640", "")

def changes(left, right):
    matcher = difflib.SequenceMatcher(a=left, b=right, autojunk=False)
    removed, added = [], []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag != "equal":
            removed.extend(left[i1:i2])
            added.extend(right[j1:j2])
    return set(removed), set(added)

def category(left, right):
    removed, added = changes(left, right)
    chars = removed | added
    if chars and chars <= HAMZA:
        return "hamza_representation_only"
    if chars and chars <= SMALL_YEH:
        return "small_yeh_mark_only"
    if chars and chars <= (HAMZA | SMALL_YEH):
        return "hamza_and_small_yeh_marks"
    return "other_unclassified"

def main():
    ref, api = load_ref(), load_api()
    keys = sorted(set(ref) & set(api))
    residual = [(k, norm(ref[k]), norm(api[k])) for k in keys
                if norm(ref[k]) != norm(api[k])]
    groups = defaultdict(list)
    for key, left, right in residual:
        groups[category(left, right)].append((key, left, right))

    print(f"AYAT DIPERIKSA: {len(keys)}")
    print(f"SISA PERBEDAAN: {len(residual)}")
    print("\nRINGKASAN KATEGORI:")
    for name in ("hamza_representation_only", "small_yeh_mark_only",
                 "hamza_and_small_yeh_marks", "other_unclassified"):
        print(f"{name}: {len(groups[name])}")

    for name in ("other_unclassified", "hamza_and_small_yeh_marks",
                 "hamza_representation_only", "small_yeh_mark_only"):
        items = groups[name]
        print(f"\nCONTOH {name} (maks. 8 dari {len(items)}):")
        for (s, a), left, right in items[:8]:
            removed, added = changes(left, right)
            print(f"{s}:{a}")
            print("  TANZIL:", left)
            print("  API   :", right)
            print("  Beda karakter TANZIL:", " ".join(f"U+{ord(c):04X}" for c in sorted(removed)) or "-")
            print("  Beda karakter API   :", " ".join(f"U+{ord(c):04X}" for c in sorted(added)) or "-")
    print("\nCatatan: pengelompokan ini bersifat diagnostik. Tidak menyatakan variasi tersebut boleh disamakan secara mushaf/tajwid dan tidak mengubah data aplikasi.")

if __name__ == "__main__":
    main()
