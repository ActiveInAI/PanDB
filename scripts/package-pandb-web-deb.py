#!/usr/bin/env python3
"""Build a manual amd64 PanDB Web Debian package from a verified Linux Web runtime."""
import argparse
import os
import re
import shutil
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--runtime", type=Path, required=True, help="Extracted, locally built PanDB Web runtime")
parser.add_argument("--stage", type=Path, required=True, help="New staging directory on a writable filesystem")
parser.add_argument("--output", type=Path, required=True, help="Destination .deb (must not exist)")
parser.add_argument("--version", required=True, help="Debian package version")
args = parser.parse_args()
source = args.runtime.resolve(strict=True)
stage = args.stage.resolve()
output = args.output.resolve()
assert output.suffix == ".deb" and not output.exists()
assert not stage.exists()
assert not source.is_relative_to(stage) and not stage.is_relative_to(source)
assert not output.is_relative_to(stage) and not output.is_relative_to(source)
assert re.fullmatch(r"[0-9][0-9A-Za-z.+~:-]*", args.version)
for name in ("start.sh", "bin/dbx-web", "bin/dbx-duckdb-driver", "dist/index.html", "LICENSE", "README.txt", "BUILD-ID"):
    p = source / name
    assert p.is_file() and not p.is_symlink(), name
assert all(not p.is_symlink() for p in source.rglob("*")), "Runtime must not contain symlinks"
assert {p.name for p in source.iterdir()} == {"start.sh", "bin", "dist", "LICENSE", "README.txt", "BUILD-ID"}, "Unexpected runtime content"
assert {p.name for p in (source / "bin").iterdir()} == {"dbx-web", "dbx-duckdb-driver"}
(stage / "DEBIAN").mkdir(parents=True)
target = stage / "opt/pandb-web"
target.parent.mkdir(parents=True)
shutil.copytree(source, target)
(stage / "usr/bin").mkdir(parents=True)
fd = os.open(stage / "usr/bin/pandb-web", os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o755)
with os.fdopen(fd, "w") as wrapper:
    wrapper.write('#!/bin/sh\nexec /opt/pandb-web/start.sh "$@"\n')
doc = stage / "usr/share/doc/pandb-web"
doc.mkdir(parents=True)
shutil.copy2(source / "LICENSE", doc / "copyright")
shutil.copy2(source / "README.txt", doc / "README")
glibc = []
needed = set()
for name in ["dbx-web", "dbx-duckdb-driver"]:
    binary = target / "bin" / name
    header = subprocess.check_output(["readelf", "-h", str(binary)], text=True)
    assert "Advanced Micro Devices X86-64" in header, "Expected an amd64 ELF"
    dyn = subprocess.check_output(["readelf", "-d", str(binary)], text=True)
    needed.update(re.findall(r"Shared library: \[([^\]]+)\]", dyn))
    versions = subprocess.check_output(["readelf", "--version-info", str(binary)], text=True)
    glibc.extend(tuple(map(int, v.split("."))) for v in re.findall(r"GLIBC_([0-9]+\.[0-9]+)", versions))
libs = {
    "libfontconfig.so.1": "libfontconfig1", "libgcc_s.so.1": "libgcc-s1",
    "libstdc++.so.6": "libstdc++6", "libm.so.6": None, "libc.so.6": None,
    "ld-linux-x86-64.so.2": None, "libdl.so.2": None, "libpthread.so.0": None,
    "librt.so.1": None,
}
assert needed <= libs.keys(), f"Unexpected libraries: {needed - libs.keys()}"
assert glibc
minimum = ".".join(map(str, max(glibc)))
deps = ["bash", f"libc6 (>= {minimum})"] + sorted({libs[x] for x in needed if libs[x]})
size = sum(p.stat().st_size for p in stage.rglob("*") if p.is_file()) // 1024
control = f"""Package: pandb-web
Version: {args.version}
Architecture: amd64
Section: database
Priority: optional
Maintainer: ActiveInAI
Homepage: https://github.com/ActiveInAI/PanDB
Installed-Size: {size}
Depends: {', '.join(deps)}
Description: PanDB local Web database management runtime
 Linux x86_64 Web server, production frontend and DuckDB driver.
 Launch pandb-web as a normal user; no automatic system service.
 This manual Web package is not a native Tauri desktop installer.
"""
(stage / "DEBIAN/control").write_text(control)
output.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["dpkg-deb", "-Zgzip", "-z6", "--build", "--root-owner-group", str(stage), str(output)], check=True)
print(f"Web Debian package: {output}; minimum glibc symbol: {minimum}")
