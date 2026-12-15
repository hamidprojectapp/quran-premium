import json
import time
import urllib.request
from pathlib import Path

BASE = "https://equran.id/api/v2"
OUT = Path("validation/hasil-schema-equran-v2")
OUT.mkdir(parents=True, exist_ok=True)

def fetch(path):
    req = urllib.request.Request(
        BASE + path,
        headers={"User-Agent": "QuranPremium-Validation/1.0"}
    )
    with urllib.request.urlopen(req, timeout=40) as r:
        result = json.loads(r.read().decode("utf-8"))
    if result.get("code") != 200:
        raise ValueError(f"API status tidak berhasil: {result}")
    return result["data"]

def main():
    errors = []
    total = 0
    surahs_ok = 0
    audio_ok = 0
    missing_fields = []

    print("Mengambil daftar surah...")
    surahs = fetch("/surat")

    if len(surahs) != 114:
        errors.append(f"Jumlah surah tidak 114: {len(surahs)}")

    for s in surahs:
        number = s["nomor"]
        name = s.get("namaLatin", str(number))
        print(f"[{number:03}/114] Memeriksa {name}...", flush=True)

        try:
            data = fetch(f"/surat/{number}")
            verses = data.get("ayat", [])

            if data.get("nomor") != number:
                errors.append(f"Nomor surah tidak sesuai: {number}")

            expected = s.get("jumlahAyat")
            if len(verses) != expected:
                errors.append(
                    f"{number} {name}: metadata {expected}, "
                    f"data ayat {len(verses)}"
                )

            numbers = [v.get("nomorAyat") for v in verses]

            if numbers != list(range(1, len(verses) + 1)):
                errors.append(f"{number} {name}: nomor ayat tidak berurutan")

            for v in verses:
                for field in (
                    "nomorAyat", "teksArab",
                    "teksLatin", "teksIndonesia", "audio"
                ):
                    if v.get(field) is None or v.get(field) == "":
                        missing_fields.append(
                            f"{number}:{v.get('nomorAyat')}:{field}"
                        )

                audio = v.get("audio", {})
                if isinstance(audio, dict) and len(audio) == 6:
                    audio_ok += 1

            total += len(verses)
            surahs_ok += 1

            time.sleep(0.15)

        except Exception as e:
            errors.append(f"Surah {number} {name}: {e}")

    report = [
        "VALIDASI LENGKAP API EQURAN V2",
        "=" * 45,
        f"Surah berhasil diperiksa: {surahs_ok}/114",
        f"Total ayat ditemukan: {total}",
        f"Audio ayat dengan 6 pilihan: {audio_ok}",
        f"Field kosong: {len(missing_fields)}",
        f"Kesalahan: {len(errors)}",
        "",
        "FIELD KOSONG:",
        *missing_fields,
        "",
        "KESALAHAN:",
        *errors,
        "",
        "KESIMPULAN:",
        "LULUS STRUKTUR" if (
            surahs_ok == 114
            and total == 6236
            and not errors
            and not missing_fields
        ) else "PERLU PEMERIKSAAN LANJUTAN"
    ]

    text = "\n".join(report)
    print("\n" + text)

    (OUT / "validasi-lengkap-equran-v2.txt").write_text(
        text, encoding="utf-8"
    )

    print("\nLaporan tersimpan:")
    print(OUT / "validasi-lengkap-equran-v2.txt")

if __name__ == "__main__":
    main()
