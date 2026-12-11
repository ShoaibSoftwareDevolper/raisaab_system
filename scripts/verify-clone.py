#!/usr/bin/env python3
"""Cheap clone check: no renders, model loading, network calls or browser launches."""
import json, os, subprocess
from pathlib import Path
root = Path(__file__).resolve().parent.parent
os.chdir(root)
tracked = subprocess.check_output(['git', 'ls-files', '-z']).decode().split('\0')
missing, pointers, links = [], [], []
for name in filter(None, tracked):
    p = Path(name)
    if not p.exists():
        missing.append(name)
    elif p.is_file():
        with p.open('rb') as f:
            if f.read(42).startswith(b'version https://git-lfs.github.com/spec/v1'):
                pointers.append(name)
for client in ['coachtaf', 'elvora', 'mahliv']:
    p = Path('clients') / client / 'assets'
    if not p.is_symlink() or not p.resolve().is_dir():
        links.append(str(p))
print(json.dumps({'trackedFiles': len(list(filter(None, tracked))), 'missingFiles': missing,
                  'unfetchedLfsPointers': pointers, 'brokenClientLinks': links,
                  'pass': not (missing or pointers or links)}))
raise SystemExit(1 if missing or pointers or links else 0)
