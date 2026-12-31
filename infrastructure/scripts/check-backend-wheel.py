"""Compare a local Hatchling wheel to this checkout without importing its code."""

import argparse
import csv
import hashlib
import io
import subprocess
from base64 import urlsafe_b64encode
from collections import Counter
from email.parser import BytesHeaderParser
from fnmatch import fnmatchcase
from pathlib import Path
from zipfile import BadZipFile, ZipFile

import tomllib

BACKEND = Path(__file__).resolve().parents[2] / "backend"


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


def source_files(excludes: list[str]) -> set[str]:
    # Include pending local work but never sweep ignored caches into the baseline.
    listing = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "app/"],
        cwd=BACKEND,
    )
    return {
        name
        for name in listing.decode().split("\0")
        if name
        and (BACKEND / name).is_file()
        and not any(fnmatchcase(name, pattern) for pattern in excludes)
    }


def verify_record(wheel: ZipFile, record: str) -> None:
    rows = list(csv.reader(io.StringIO(wheel.read(record).decode("utf8"))))
    expected = [[record, "", ""]]
    for name in wheel.namelist():
        if name == record:
            continue
        data = wheel.read(name)
        digest = urlsafe_b64encode(hashlib.sha256(data).digest()).decode().rstrip("=")
        expected.append([name, f"sha256={digest}", str(len(data))])
    require(sorted(rows) == sorted(expected), "RECORD mismatch")


def verify(wheel: ZipFile) -> None:
    config = tomllib.loads((BACKEND / "pyproject.toml").read_text(encoding="utf8"))
    project = config["project"]
    runtime = project["dependencies"]
    dev = project["optional-dependencies"]["dev"]
    prefix = (
        project["name"].replace("-", "_") + "-" + project["version"] + ".dist-info/"
    )
    names = set(wheel.namelist())
    require(len(names) == len(wheel.infolist()), "duplicate wheel entry")
    expected_metadata = {prefix + key for key in ("METADATA", "WHEEL", "RECORD")}
    require(
        {n for n in names if ".dist-info/" in n} == expected_metadata,
        "unexpected or missing wheel metadata",
    )
    parser = BytesHeaderParser()
    metadata = parser.parsebytes(wheel.read(prefix + "METADATA"))
    builder = parser.parsebytes(wheel.read(prefix + "WHEEL"))
    for field in ("Name", "Version", "Requires-Python"):
        require(
            metadata.get_all(field) == [project[field.lower()]], f"{field} mismatch"
        )
    require(
        builder.get_all("Generator")
        == [pin.replace("==", " ") for pin in config["build-system"]["requires"]],
        "builder mismatch",
    )
    # Current pyproject uses exact pins and a single optional group.
    expected = runtime + [f"{pin}; extra == 'dev'" for pin in dev]
    require(
        Counter(pin.lower() for pin in metadata.get_all("Requires-Dist", []))
        == Counter(pin.lower() for pin in expected),
        "dependencies mismatch",
    )
    sources = source_files(
        config["tool"]["hatch"]["build"]["targets"]["wheel"]["exclude"]
    )
    payload = names - expected_metadata
    require(not payload - sources, "unexpected wheel payload")
    require(not sources - payload, "missing wheel payload")
    for name in sources:
        source = BACKEND / name
        require(
            not source.is_symlink() and source.read_bytes() == wheel.read(name),
            "wheel content mismatch",
        )
    verify_record(wheel, prefix + "RECORD")
    print(
        f"Matched {len(runtime)} runtime and {len(dev)} dev pins, {len(sources)} files"
    )


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("wheel", type=Path)
    args = cli.parse_args()
    try:
        with ZipFile(args.wheel) as archive:
            verify(archive)
    except (
        BadZipFile,
        csv.Error,
        OSError,
        ValueError,
        KeyError,
        subprocess.CalledProcessError,
    ) as exc:
        cli.exit(
            1,
            f"Wheel check failed: {exc if isinstance(exc, ValueError) else type(exc).__name__}\n",
        )
