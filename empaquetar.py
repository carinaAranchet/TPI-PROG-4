"""Genera el .zip de entrega: backend/, frontend/ y README.md en la raíz,
sin node_modules, venv, .env, builds, cachés ni bases locales.

Uso (desde esta carpeta):  python empaquetar.py
El zip queda en la carpeta de arriba: ../Aranchet_Carina_TPI.zip
"""

import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
DESTINO = RAIZ.parent / "Aranchet_Carina_TPI.zip"

CARPETAS_EXCLUIDAS = {"node_modules", ".venv", "venv", "__pycache__", "dist", ".git", ".tmp"}
ARCHIVOS_EXCLUIDOS = {".env"}
EXTENSIONES_EXCLUIDAS = {".pyc", ".db", ".zip", ".log"}


def incluir(ruta: Path) -> bool:
    partes = ruta.relative_to(RAIZ).parts
    if any(p in CARPETAS_EXCLUIDAS for p in partes):
        return False
    return ruta.name not in ARCHIVOS_EXCLUIDOS and ruta.suffix not in EXTENSIONES_EXCLUIDAS


def main() -> None:
    readme = (RAIZ / "README.md").read_text(encoding="utf-8")
    if "COMPLETAR" in readme:
        print("⚠️  El README.md todavía tiene campos «COMPLETAR» (URL del repositorio o del video).")

    archivos = [RAIZ / "README.md"]
    for carpeta in ("backend", "frontend"):
        archivos += sorted(p for p in (RAIZ / carpeta).rglob("*") if p.is_file() and incluir(p))

    with zipfile.ZipFile(DESTINO, "w", zipfile.ZIP_DEFLATED) as zf:
        for archivo in archivos:
            zf.write(archivo, archivo.relative_to(RAIZ).as_posix())

    print(f"Zip generado: {DESTINO} ({len(archivos)} archivos, {DESTINO.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
