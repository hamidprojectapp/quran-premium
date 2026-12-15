import urllib.request
import json
from pathlib import Path
from datetime import datetime

BASE = "https://equran.id/api/v2"
OUTPUT = Path("validation/hasil-text/hasil-cek-equran-v2.txt")
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

paths = ["/", "/surat", "/surat/1", "/surat/2"]

lines = [
    "PEMERIKSAAN API eQURAN.ID V2",
    "QURAN PREMIUM",
    "Waktu: " + datetime.now().isoformat(),
    "=" * 65
]

for path in paths:
    url = BASE + path
    lines += ["", "=" * 65, "ENDPOINT: " + url, "=" * 65]

    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "QuranPremium-Validation/1.0"}
        )

        with urllib.request.urlopen(req, timeout=45) as response:
            raw = response.read().decode("utf-8")
            data = json.loads(raw)

            lines.append("HTTP STATUS: " + str(response.status))
            lines.append(
                json.dumps(data, ensure_ascii=False, indent=2)
            )

    except Exception as e:
        lines.append("ERROR: " + str(e))

lines += [
    "",
    "=" * 65,
    "AKHIR PEMERIKSAAN"
]

OUTPUT.write_text("\n".join(lines), encoding="utf-8")

print("PEMERIKSAAN SELESAI")
print("File hasil:", OUTPUT)
print("Ukuran:", OUTPUT.stat().st_size, "bytes")
print("Silakan buka dan salin isi file tersebut.")
