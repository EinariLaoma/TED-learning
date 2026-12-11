#!/usr/bin/env python3
"""Stamp sw.js with the release version and per-file content hashes (run before every release).
Usage: python3 tools/stamp_sw.py 1.11.1"""
import hashlib, json, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["./", "index.html", "app.css", "app.js", "data.js", "manifest.webmanifest", "icons/icon.svg", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "fonts/literata-400.woff2", "fonts/literata-600.woff2", "vendor/jspdf.umd.min.js", "vendor/html2canvas.min.js", "vendor/xlsx.full.min.js", "vendor/compromise.min.js", "vendor/pdf.min.js", "vendor/pdf.worker.min.js", "dict.json", "align-worker.js"]
ver = sys.argv[1]
h = lambda p: hashlib.sha1(open(os.path.join(root, p), "rb").read()).hexdigest()[:10]
m = {f: h("index.html" if f == "./" else f) for f in FILES}
allh = hashlib.sha1("".join(m.values()).encode()).hexdigest()[:10]
p = os.path.join(root, "sw.js"); s = open(p).read()
s = re.sub(r'const CACHE = "[^"]*";', f'const CACHE = "tedjd-{ver}-{allh}";', s, 1)
s = re.sub(r"const FILES = \{[^\n]*\};", "const FILES = " + json.dumps(m, separators=(",", ":")) + ";", s, 1)
open(p, "w").write(s)
ip = os.path.join(root, "index.html"); t = open(ip).read()
t2 = re.sub(r'window\.TED_VERSION="[^"]*"', f'window.TED_VERSION="{ver}"', t, 1)
if t2 != t:
    open(ip, "w").write(t2)
    m["./"] = m["index.html"] = h("index.html"); allh = hashlib.sha1("".join(m.values()).encode()).hexdigest()[:10]
    s = re.sub(r'const CACHE = "[^"]*";', f'const CACHE = "tedjd-{ver}-{allh}";', s, 1)
    s = re.sub(r"const FILES = \{[^\n]*\};", "const FILES = " + json.dumps(m, separators=(",", ":")) + ";", s, 1)
    open(p, "w").write(s)
print("stamped", ver, allh, len(m), "files")
