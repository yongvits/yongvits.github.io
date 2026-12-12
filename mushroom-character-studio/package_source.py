from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
with ZipFile(root / "source.zip", "w", ZIP_DEFLATED) as archive:
    for file in sorted(root.rglob("*")):
        if file.is_file() and file.name != "source.zip" and not any(p.startswith(".") for p in file.relative_to(root).parts):
            archive.write(file, file.relative_to(root))
