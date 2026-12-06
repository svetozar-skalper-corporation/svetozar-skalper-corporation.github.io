#!/usr/bin/env python3
"""Static-site checks for the Svetozar Skalper Corporation club site (stdlib only)."""
import shutil
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", ".opencode", "node_modules"}
MAX_FILE = int(1.5 * 1024 * 1024)
MAX_TOTAL = 8 * 1024 * 1024
URL_ATTRS = {"src", "href", "poster", "data-src"}
SKIP_SCHEMES = ("http://", "https://", "//", "mailto:", "tel:", "data:", "javascript:")


def walk(suffix):
    out = []
    for p in sorted(ROOT.rglob("*" + suffix)):
        rel = p.relative_to(ROOT)
        if any(part in SKIP_DIRS for part in rel.parts) or not p.is_file():
            continue
        out.append(p)
    return out


def rel(p):
    return str(p.relative_to(ROOT))


class Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.tags = []  # (tag, attrs dict, line)
        self.hidden_depth = 0
        self._stack = []

    def handle_starttag(self, tag, attrs):
        a = {k: (v if v is not None else "") for k, v in attrs}
        for key in ("id", "name"):
            if a.get(key):
                self.ids.add(a[key])
        hidden = a.get("aria-hidden") == "true" or a.get("role") == "presentation"
        a["__hidden_ctx"] = "1" if (self.hidden_depth or hidden) else ""
        self.tags.append((tag, a, self.getpos()[0]))
        if tag not in ("img", "br", "hr", "meta", "link", "input", "source", "area", "base", "col", "embed", "wbr"):
            self._stack.append((tag, hidden))
            if hidden:
                self.hidden_depth += 1

    def handle_endtag(self, tag):
        for i in range(len(self._stack) - 1, -1, -1):
            if self._stack[i][0] == tag:
                for _, h in self._stack[i:]:
                    if h:
                        self.hidden_depth -= 1
                del self._stack[i:]
                break


def parse(path):
    c = Collector()
    c.feed(path.read_text(encoding="utf-8", errors="replace"))
    return c


def check_anchors():
    fails = []
    for f in walk(".html"):
        c = parse(f)
        for tag, a, line in c.tags:
            href = a.get("href", "")
            if href.startswith("#") and href != "#":
                if href[1:] not in c.ids:
                    fails.append(f"{rel(f)}:{line} dead anchor {href}")
    return fails


def check_assets_exist():
    fails = []
    for f in walk(".html"):
        c = parse(f)
        for tag, a, line in c.tags:
            for attr in URL_ATTRS:
                v = a.get(attr, "").strip()
                if not v or v.startswith("#") or v.lower().startswith(SKIP_SCHEMES):
                    continue
                if tag not in ("link", "script", "img", "a", "source", "video", "audio", "iframe"):
                    continue
                path = urlparse(v).path
                if not path:
                    continue
                target = ROOT / path.lstrip("/") if path.startswith("/") else f.parent / path
                if not target.exists():
                    fails.append(f"{rel(f)}:{line} <{tag}> {attr}={v} missing")
    return fails


def check_images():
    fails = []
    for f in walk(".html"):
        c = parse(f)
        for tag, a, line in c.tags:
            if tag != "img" or a.get("__hidden_ctx"):
                continue
            missing = [k for k in ("width", "height") if not a.get(k)]
            if not a.get("alt", "").strip():
                missing.append("alt")
            if missing:
                fails.append(f"{rel(f)}:{line} <img src={a.get('src', '?')}> missing {','.join(missing)}")
    return fails


def asset_total():
    total = 0
    big = []
    d = ROOT / "assets"
    if d.is_dir():
        for p in d.rglob("*"):
            if p.is_file():
                s = p.stat().st_size
                total += s
                if s > MAX_FILE:
                    big.append((p, s))
    return total, big


def check_asset_sizes():
    total, big = asset_total()
    fails = [f"{rel(p)} is {s} bytes (> {MAX_FILE})" for p, s in big]
    if total > MAX_TOTAL:
        fails.append(f"assets total {total} bytes (> {MAX_TOTAL})")
    return fails


def check_tidy():
    exe = shutil.which("tidy")
    if not exe:
        return None
    fails = []
    for f in walk(".html"):
        r = subprocess.run([exe, "-errors", "-quiet", str(f)], capture_output=True, text=True)
        for ln in (r.stdout + r.stderr).splitlines():
            if "Error:" in ln and "is not recognized!" not in ln:
                fails.append(f"{rel(f)}: {ln.strip()}")
    return fails


def check_node_syntax():
    files = walk(".js")
    if not files:
        return []
    exe = shutil.which("node")
    if not exe:
        return None
    fails = []
    for f in files:
        r = subprocess.run([exe, "--check", str(f)], capture_output=True, text=True)
        if r.returncode != 0:
            first = (r.stderr.strip().splitlines() or ["syntax error"])[0]
            fails.append(f"{rel(f)}: {first}")
    return fails


def main():
    results = []
    total, _ = asset_total()
    results.append(("anchors", check_anchors(), "all #anchors resolve"))
    results.append(("assets-exist", check_assets_exist(), "all local refs exist"))
    results.append(("images", check_images(), "all content imgs have alt/width/height"))
    results.append(("asset-sizes", check_asset_sizes(), f"total {total} bytes, none over limit"))
    results.append(("tidy", check_tidy(), "no tidy errors"))
    nf = len(walk(".js"))
    results.append(("node-syntax", check_node_syntax(), f"{nf} files"))
    bad = 0
    for name, fails, ok in results:
        if fails is None:
            print(f"SKIP {name} tool not installed")
        elif fails:
            bad += 1
            for x in fails:
                print(f"FAIL {name} {x}")
        else:
            print(f"PASS {name} {ok}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
