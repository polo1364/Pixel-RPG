"""Archive the latest Windows build, verifying each file against its SHA-256 manifest."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[1]
build = json.loads((root / "tmp/windows-latest.json").read_text(encoding="utf-8"))
app_dir, output = Path(build["appDir"]).resolve(), Path(build["output"]).resolve()
if not app_dir.is_relative_to(root / "dist") or not output.is_relative_to(root / "dist"):
    raise ValueError("Build paths must remain inside this project's dist directory")
manifest = json.loads((output / "manifest.json").read_text(encoding="utf-8"))
archive = output / "Pixel-RPG-Windows-x64.zip"
with zipfile.ZipFile(archive, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=1, allowZip64=True) as package:
    for index, item in enumerate(manifest["files"]):
        source = (app_dir / item["path"]).resolve()
        if not source.is_relative_to(app_dir):
            raise ValueError("Manifest path escaped application directory")
        digest = hashlib.sha256()
        with source.open("rb") as incoming, package.open(f"{app_dir.name}/{item['path']}", "w", force_zip64=True) as outgoing:
            while chunk := incoming.read(1024 * 1024):
                digest.update(chunk)
                outgoing.write(chunk)
        if digest.hexdigest() != item["sha256"] or source.stat().st_size != item["bytes"]:
            raise ValueError(f"Packaged file changed: {item['path']}")
        if index % 1000 == 0:
            print(f"Archived {index + 1}/{len(manifest['files'])} files", flush=True)
    package.write(output / "manifest.json", f"{app_dir.name}/manifest.json")
print("Verifying ZIP CRC...", flush=True)
with zipfile.ZipFile(archive) as package:
    failure = package.testzip()
    if failure:
        raise ValueError(f"ZIP CRC failure: {failure}")
with archive.open("rb") as stream:
    checksum = hashlib.file_digest(stream, "sha256").hexdigest()
(output / "Pixel-RPG-Windows-x64.zip.sha256").write_text(f"{checksum}  {archive.name}\n", encoding="ascii")
print(json.dumps({"archive": str(archive), "bytes": archive.stat().st_size, "files": len(manifest["files"]), "sha256": checksum, "crc": "PASS"}), flush=True)
