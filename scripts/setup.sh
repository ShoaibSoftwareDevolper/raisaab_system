#!/usr/bin/env bash
# Run from a fresh Linux/WSL clone; all installations stay local to the project.
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
export PATH="$PWD/tools/bin:$PATH"
for binary in git node npm ffmpeg ffprobe python3; do
  command -v "$binary" >/dev/null || { echo "Missing $binary: see SETUP.md" >&2; exit 1; }
done
git lfs version >/dev/null || { echo 'Install Git LFS first; see SETUP.md.' >&2; exit 1; }
node -e 'if(Number(process.versions.node.split(".")[0])<22) {console.error("Use Node 22: nvm install && nvm use");process.exit(1)}'
python3 -c 'import sys; assert sys.version_info >= (3, 12), "Use Python 3.12+ (3.12 tested)"'
git lfs install --local
git config lfs.concurrenttransfers 1
git lfs pull
npm ci
python3 -m venv tools/.venv
tools/.venv/bin/python -m pip install -r tools/requirements.txt
node -e 'require("@remotion/renderer").ensureBrowser().catch(e => {console.error(e); process.exit(1)})'
python3 scripts/verify-clone.py
tools/videoctl doctor
printf '\nReady. Run npm run studio, then open http://127.0.0.1:3400\n'
