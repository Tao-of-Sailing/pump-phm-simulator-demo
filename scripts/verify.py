#!/usr/bin/env python3
"""Portable static-package verification script for pump-phm-simulator-demo.

Uses Python 3's standard library only. Checks required files, UTF-8 without BOM,
relative Markdown links, relative HTML asset paths, Open Graph tags, and absence
of leaked machine-specific home paths.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    ".nojekyll",
    "index.html",
    "en.html",
    "zh.html",
    "LICENSE",
    "NOTICE",
    "README.md",
    "README.zh-CN.md",
    "THIRD_PARTY_NOTICES.md",
    "ASSET_PROVENANCE.md",
    "launch.py",
    "src/main.js",
    "src/i18n.js",
    "src/phm-engine.js",
    "src/phm-showroom.js",
    "src/phm-showroom-scene.js",
    "src/phm-showroom-charts.js",
    "src/valve-geometry.js",
    "styles/base.css",
    "styles/showroom.css",
    "assets/studio-background.png",
    "assets/brand/logo-icon.svg",
    "assets/brand/logo-icon-inverse.svg",
    "vendor/three.module.js",
    "vendor/OrbitControls.js",
    "vendor/Reflector.js",
    "vendor/THREE-LICENSE.txt",
]

TEXT_EXTS = {".md", ".html", ".css", ".js", ".py", ".txt", ".bat", ".command", ".svg"}
SKIP_DIRS = {".git", "__pycache__", ".venv"}
LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)#?\s]+)(?:[#?][^)]*)?\)")
PATH_LEAK_RE = re.compile(r"(/" + r"Users/[^\s\"']+/?|/" + r"home/[^\s\"']+/?|C:\\\\" + r"Users\\\\[^\s\"']+)")
ROOT_ABS_ASSET_RE = re.compile(r"""(?:src|href)\s*=\s*["']/(?:src|styles|assets|vendor)/""")


def main() -> int:
    errors: list[str] = []

    for rel in REQUIRED_FILES:
        if not (ROOT / rel).is_file():
            errors.append(f"[MISSING] Required file missing: {rel}")

    for html_name in ("index.html", "en.html", "zh.html"):
        html_path = ROOT / html_name
        if not html_path.is_file():
            continue
        html = html_path.read_text(encoding="utf-8")
        if ROOT_ABS_ASSET_RE.search(html):
            errors.append(f"[SUBPATH] Root-relative asset path found in {html_name}")
        if "./vendor/three.module.js" not in html:
            errors.append(f"[IMPORTMAP] Missing ./vendor/three.module.js in {html_name}")
        if 'property="og:image"' not in html or 'name="twitter:card"' not in html:
            errors.append(f"[OG] Missing Open Graph / Twitter Card metadata in {html_name}")

    scanned = 0
    md_count = 0
    for p in sorted(ROOT.rglob("*")):
        if any(part in SKIP_DIRS for part in p.parts) or not p.is_file():
            continue
        if p.suffix.lower() not in TEXT_EXTS:
            continue
        scanned += 1
        rel = str(p.relative_to(ROOT))
        raw = p.read_bytes()
        if raw.startswith(b"\xef\xbb\xbf"):
            errors.append(f"[BOM] UTF-8 BOM detected in {rel}")
            continue
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError as exc:
            errors.append(f"[ENCODING] Non-UTF-8 file {rel}: {exc}")
            continue

        if p.name != "verify.py":
            for m in PATH_LEAK_RE.finditer(text):
                hit = m.group(0)
                if "<" not in hit and "example" not in hit.lower():
                    errors.append(f"[PATH_LEAK] Machine path '{hit}' found in {rel}")

        if p.suffix.lower() == ".md":
            md_count += 1
            for m in LINK_RE.finditer(text):
                target = m.group(1)
                if target.startswith(("http://", "https://", "mailto:")):
                    continue
                if any(ch in target for ch in ("<", ">")):
                    continue
                if not (p.parent / target).resolve().exists():
                    errors.append(f"[LINK] Broken relative link '{target}' in {rel}")

    for e in errors:
        print(f"FAIL  {e}", file=sys.stderr)

    print(f"VERIFY_SUMMARY: checked {len(REQUIRED_FILES)} required files, scanned {scanned} text files ({md_count} markdown), {len(errors)} errors.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
