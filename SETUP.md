# Clone and run raisaab_system on a new device

This is Frameflow's chat-directed video editing workspace. Code, all client briefs/context, reference videos, original footage, images/PNG assets, sound/music, fonts, model weights, deliveries and saved preview projects are included. Large binary files use Git LFS. Dependencies and machine secrets are deliberately not included.

## 1. Prepare the device

The existing working setup is Ubuntu Linux, Node 22.22.0 and Python 3.12.3. On Windows, use Ubuntu 24.04 under WSL2 and clone inside the Linux home directory (not `/mnt/c`), preserving symlinks. macOS may need different Python wheels; it has not been validated. Native Windows is not supported by the Python media CLI (`fcntl`, Unix paths and shell tools).

Ubuntu / WSL prerequisites:

```bash
sudo apt update
sudo apt install -y git git-lfs ffmpeg python3 python3-venv python3-pip libgl1 libglib2.0-0 libportaudio2 libsndfile1 curl ca-certificates libnss3 libdbus-1-3 libatk1.0-0 libasound2t64 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libgbm-dev libcups2 libcairo2 libpango-1.0-0 libatk-bridge2.0-0
```

Install Node with your usual Node version manager. After cloning, `nvm install` and `nvm use` read the included `.nvmrc`. Do not replace the lockfile with a dependency upgrade during setup.

Allow at least 25 GB free for the checkout, LFS object store, dependencies and render scratch; more for new footage. Keep at least 8 GB free before rendering. First installation needs internet for packages, Chromium and possibly Whisper model downloads. No API key is needed for existing-footage editing/rendering.

## 2. Clone with the actual media

```bash
git lfs install
GIT_LFS_SKIP_SMUDGE=1 git clone https://github.com/ShoaibSoftwareDevolper/raisaab_system.git
cd raisaab_system
git config lfs.concurrenttransfers 1
git lfs pull
nvm install
nvm use
bash scripts/setup.sh
```

`setup.sh` downloads LFS content, runs `npm ci`, creates `tools/.venv`, installs the recorded Python dependencies, obtains Remotion's browser and checks the checkout. Run it sequentially; no render starts automatically. The first two LFS commands in setup are safe to repeat. For browser shared-library errors, use Remotion's Linux troubleshooting guide linked below rather than starting multiple browser installs.

Do **not** use GitHub's ZIP download as the working checkout: use `git clone` and `git lfs pull`. If a video is a tiny text file starting with `version https://git-lfs.github.com/spec/v1`, its media has not downloaded. Retry `git lfs pull`; quota/auth failures must be resolved before editing those files. Nothing here enables paid LFS billing automatically.

Checks:

```bash
python3 scripts/verify-clone.py
tools/videoctl doctor
npm run typecheck
npm test
```

`tools/requirements.txt` pins direct packages to this machine's working versions; `tools/requirements-snapshot.txt` records the full original environment. A clean dependency installation on another device has not yet been tested. If an exact wheel is unavailable on your OS/Python version, use Ubuntu 24.04/Python 3.12 first; do not silently upgrade the editing stack.

## 3. Open the existing edits

```bash
npm run studio
```

Open http://127.0.0.1:3400. `studio` runs the local preview server and worker. For the player alone use `npm run dev`. Keep the terminal running. On Linux, `bash 'Start Frameflow.sh'` starts the desktop launcher using Node on your PATH; the old `Frameflow.desktop` is retained only as a historical launcher and contains the original machine's path.

Current Coach TAF Reel 05:

http://127.0.0.1:3400/?video=f6d94c1f-efb0-431c-969e-cdadb8b48d55

The Elvora/Mahliv asset directories were empty on the source machine; tracked placeholders preserve their client symlinks without inventing media.

Saved `data/projects/` and `data/media/` preserve preview history and analysis. Delivered files can also be opened directly under `public/assets/clients/coachtaf/deliverables/reel05/`: final, clean video and clean voice. The current delivery folder contains only those three media files; older versions remain in Git history and working notes. Localhost links always refer to the device running the app.

## 4. Continue editing with an agent

Read these before making changes:

1. `AGENTS.md` — workflow and resource limits.
2. `clients/<client>/CONTEXT.md` — client brief, direction, current revision and approvals.
3. The reel's `README.md`, `reel.json`, `project.json` and `edl.json`.
4. `docs/editing-system/EDITORIAL-STANDARD.md` and `remotion/reel/README.md`.

Chat prompts direct the edit; no external LLM API runs by default. Existing footage/voice and local tools come first. Reference motion principles may inform original graphics. Do not alter the minimal preview UI during editing.

For an authorized new revision, inspect and preview before the full render:

```bash
tools/videoctl style-check clients/coachtaf/reel05
tools/videoctl stills clients/coachtaf/reel05 1.8,5.8,43.9
tools/videoctl render clients/coachtaf/reel05 --chunk 15 --keep-old
```

The last command creates a new render; it is not required merely to watch the included delivery. One media-heavy job at a time. Defaults are one worker/thread; keep browser suites off on weak laptops. An interrupted render may leave scratch files: check progress before restarting. Historical `review-v*/` scripts capture specific revisions; do not blindly rerun them over current work.

## 5. Secrets, optional tools and future pushes

- `.env*`, `data/.master-key`, `data/settings.enc`, worker state, logs, installed dependencies, build/browser/render caches and `tools/bin/` are excluded. Credentials must be configured privately on each new device; never put them in client plans or public assets. The current free/local workflow needs none. Merely copying an API key into `.env` does not configure `lib/store.ts`'s encrypted provider store.
- The external `/home/gtechsources/Desktop/lemo-opuscar` checkout is not part of this repository. It is optional; standard Remotion reels do not depend on it. Follow its upstream installation/licensing instructions separately if needed; do not redistribute its style documents here.
- Existing media/model/font licences remain with their owners. This public repository does not grant new redistribution rights to third-party files.
- On the original device the remote uses the `github-shoaib` SSH alias, authenticated as `ShoaibSoftwareDevolper`. On a new device configure your own GitHub SSH key, then use the standard remote below; do not copy private SSH keys into the repository.

```bash
git remote set-url origin git@github.com:ShoaibSoftwareDevolper/raisaab_system.git
git config user.name 'YOUR NAME'
git config user.email 'YOUR VERIFIED OR GITHUB NOREPLY EMAIL'
git add .
git commit -m 'Describe the actual edit'
git push origin main
```

On the original laptop Git LFS was bootstrapped locally into ignored `tools/bin/`; run `export PATH="$PWD/tools/bin:$PATH"` from the repository before Git commands, or install Git LFS system-wide.

Install Git LFS on every device before committing media. `.gitattributes` tracks binary formats, including uppercase camera-file extensions. Keep the LFS pre-push hook installed.

Official references: [Git LFS installation](https://docs.github.com/en/repositories/working-with-files/managing-large-files/installing-git-large-file-storage), [cloning LFS repositories](https://docs.github.com/en/repositories/working-with-files/managing-large-files/cloning-a-repository-that-contains-large-files), [Remotion Linux dependencies](https://www.remotion.dev/docs/miscellaneous/linux-dependencies).
