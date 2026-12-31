"""Exercise the wheel checker with a local build and temporary modified copies."""

import argparse
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

CHECK = (
    Path(__file__).resolve().parents[1]
    / "infrastructure/scripts/check-backend-wheel.py"
)


def check(path: Path, error: str = "") -> None:
    result = subprocess.run(
        [sys.executable, "-I", str(CHECK), str(path)],
        text=True,
        capture_output=True,
        check=False,
    )
    if result.returncode != int(bool(error)) or error not in result.stderr:
        raise AssertionError(f"Unexpected verdict for {error or 'clean wheel'}")


def exercise(path: Path) -> None:
    check(path)
    with ZipFile(path) as archive:
        files = {key: archive.read(key) for key in archive.namelist()}
    source_only = (
        "app/scripts/export_qa_api_inventory.py",
        "app/scripts/smoke_qa_sessions.py",
    )
    if any(name in files for name in source_only):
        raise AssertionError("Source-only QA command found in backend wheel")
    meta = next(key for key in files if key.endswith(".dist-info/METADATA"))
    prefix = meta.removesuffix("METADATA")
    cases = [
        (meta, files[meta].replace(b"Requires-Dist:", b"Removed:", 1), "dependencies"),
        (meta, files[meta].replace(b"Requires-Python:", b"Removed:"), "Python"),
        (prefix + "WHEEL", b"Generator: other\n", "builder"),
        (prefix + "RECORD", b"", "RECORD"),
        ("app/tests/example.py", b"", "unexpected wheel payload"),
        *((name, b"", "unexpected wheel payload") for name in source_only),
        ("app/modules/blockchain/service.py", b"", "unexpected wheel payload"),
        ("app/main.py", b"changed", "content"),
        ("app/main.py", None, "missing wheel payload"),
        ("other.dist-info/METADATA", b"", "metadata"),
    ]
    with TemporaryDirectory() as temp:
        target = Path(temp) / path.name
        for name, data, error in cases:
            with ZipFile(target, "w") as modified:
                for key, value in (files | {name: data}).items():
                    if value is not None:
                        modified.writestr(key, value)
            check(target, error)
    print(f"Accepted original and rejected {len(cases)} modified wheels")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wheel", type=Path)
    exercise(parser.parse_args().wheel)
