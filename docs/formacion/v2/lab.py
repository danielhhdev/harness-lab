"""Lanzador local para la segunda edición. Python 3.10+ y Node 24."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
MATERIAL = HERE / "practicas"
ORDER = ("1", "2", "4", "3", "5", "6", "7")
PYTHON = [sys.executable, "-E", "-B", "-X", "utf8"]


def checked_sources(unit):
    """Solo acepta las piezas revisadas. Ignora títulos, cambios de prosa y CRLF."""
    spec = json.loads((MATERIAL / "fuentes.json").read_text(encoding="utf-8"))[unit]
    path = HERE.parent / spec["archivo"]
    if path.suffix == ".zip":
        with ZipFile(path) as archive:
            parts = [archive.read(name) for name in spec["huellas"]]
    else:
        text = path.read_text(encoding="utf-8")
        parts = [m[1].encode() for m in re.finditer(
            r"^```(?:python|js)\n(.*?)^```[ \t]*$", text, re.S | re.M
        )]
    by_hash = {}
    for part in parts:
        data = part.replace(b"\r\n", b"\n")
        by_hash[hashlib.sha256(data).hexdigest()] = data
    result = {}
    for name, fingerprint in spec["huellas"].items():
        if fingerprint not in by_hash or Path(name).name != name:
            raise ValueError(f"{name} difiere de la edición revisada. Revisa el material antes de usarlo.")
        result[name] = by_hash[fingerprint]
    return result


def prepare(unit, target):
    sources = checked_sources(unit)
    target.mkdir()  # No sobrescribir una carpeta de ejercicios anterior.
    for name, data in sources.items():
        (target / name).write_bytes(data)
    for path in MATERIAL.glob(f"v0{unit}.*"):
        shutil.copyfile(path, target / path.name)


def execute(unit, target):
    def run(*cmd):
        subprocess.run(cmd, check=True, cwd=target, timeout=90)

    if unit == "1":
        target.mkdir()
        run("node", str(MATERIAL / "v01.mjs"))
        return
    prepare(unit, target)
    if unit == "4":
        run("node", "--test", "harness.test.mjs")
        run("node", "v04.mjs", str(HERE.parents[2]))
        return
    if unit == "2":
        run(*PYTHON, "mini_harness.py")
        run("node", "v02.mjs")
    else:
        run(*PYTHON, "-m", "unittest", "discover", "-p", "test_*.py")
    run(*PYTHON, f"v0{unit}.py")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("volumen", choices=(*ORDER, "todos"))
    parser.add_argument("--exportar", type=Path, help="Prepara V02 a V07 en una carpeta nueva, sin ejecutar.")
    args = parser.parse_args()
    if args.exportar:
        if args.volumen in ("1", "todos"):
            parser.error("Elige un volumen del 2 al 7. El 1 usa directamente el dominio del proyecto.")
        prepare(args.volumen, args.exportar)
        print(f"Material preparado en {args.exportar.resolve()}")
        return
    with tempfile.TemporaryDirectory(prefix="harness-lab-") as temp:
        for unit in (ORDER if args.volumen == "todos" else [args.volumen]):
            print(f"\nV0{unit} · prácticas", flush=True)
            execute(unit, Path(temp) / unit)
            print(f"V0{unit} · comprobaciones superadas", flush=True)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        sys.exit(f"Práctica interrumpida. {error}")
