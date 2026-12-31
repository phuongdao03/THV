"""Offline dependency checks for the active backend test environment."""

import platform
import tomllib
from collections import deque
from collections.abc import Iterable
from importlib import metadata
from pathlib import Path

import pytest
from packaging.requirements import Requirement
from packaging.specifiers import SpecifierSet
from packaging.utils import canonicalize_name


def index(
    distributions: Iterable[metadata.Distribution],
) -> dict[str, metadata.Distribution]:
    packages: dict[str, metadata.Distribution] = {}
    for dist in distributions:
        name = canonicalize_name(dist.name)
        assert name not in packages, f"duplicate distribution: {name}"
        packages[name] = dist
    return packages


def check(roots: list[str], packages: dict[str, metadata.Distribution]) -> set[str]:
    pending = deque(
        ("backend", req)
        for req in map(Requirement, roots)
        if req.marker is None or req.marker.evaluate({"extra": ""})
    )
    visited: set[tuple[str, str]] = set()
    while pending:
        parent, requirement = pending.popleft()
        name = canonicalize_name(requirement.name)
        package = packages.get(name)
        assert package is not None, f"{parent} requires missing {name}"
        # Every parent imposes its own constraint, even on an already visited node.
        assert package.version in requirement.specifier, (
            f"{parent} requires {name}{requirement.specifier}, found {package.version}"
        )
        for extra in sorted({"", *requirement.extras}):
            if (name, extra) in visited:
                continue
            visited.add((name, extra))
            if extra:
                provided = package.metadata.get_all("Provides-Extra", [])
                assert canonicalize_name(extra) in {
                    canonicalize_name(x) for x in provided
                }, f"{name} lacks extra {extra}"
            for child in map(Requirement, package.requires or []):
                if child.marker is None or child.marker.evaluate({"extra": extra}):
                    pending.append((name, child))
    return {name for name, _ in visited}


def test_backend_install() -> None:
    manifest = Path(__file__).resolve().parents[1] / "backend/pyproject.toml"
    project = tomllib.loads(manifest.read_text(encoding="utf8"))["project"]
    assert platform.python_version() in SpecifierSet(project["requires-python"])
    installed = index(metadata.distributions())
    runtime = project["dependencies"]
    dev = project["optional-dependencies"]["dev"]
    production = check(runtime, installed)
    combined = check(runtime + dev, installed)
    print(f"{len(production)} runtime packages, {len(combined)} including dev")


def test_constraints_survive_cycles_and_late_extras(tmp_path: Path) -> None:
    # The second route to core activates an extra after the base was visited.
    def package(name: str, *headers: str) -> None:
        folder = tmp_path / f"{name}-1.dist-info"
        folder.mkdir()
        (folder / "METADATA").write_text(
            "\n".join([f"Name: {name}", "Version: 1", *headers]), encoding="utf8"
        )

    package(
        "core",
        "Provides-Extra: opt",
        "Requires-Dist: helper",
        'Requires-Dist: leaf>=2; extra == "opt"',
        'Requires-Dist: unused; extra == "other"',
        'Requires-Dist: future; python_version >= "99"',
    )
    package("helper", "Requires-Dist: core")
    package("leaf")
    packages = index(metadata.distributions(path=[str(tmp_path)]))
    assert check(["core", 'unused; python_version >= "99"'], packages) == {
        "core",
        "helper",
    }
    with pytest.raises(AssertionError, match="duplicate distribution"):
        index([packages["core"], packages["core"]])
    with pytest.raises(AssertionError, match="lacks extra"):
        check(["core[unknown]"], packages)
    with pytest.raises(AssertionError, match="leaf"):
        check(["core", "core[opt]"], packages)
    with pytest.raises(AssertionError, match="core"):
        check(["core", "core>=2"], packages)
    with pytest.raises(AssertionError, match="missing"):
        check(["missing"], packages)
