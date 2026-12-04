# Building, installing and re-branding this fork

This repository builds **two** apps from one source tree:

| Build | Command | Identity |
|---|---|---|
| Natively (upstream) | `npm run app:build` | `com.apple.corespeechd`, `%APPDATA%\Natively` |
| This fork's app | `scripts/build-installer.*` | from `brand.config.json`, own profile |

They install side by side and keep separate data, credentials, taskbar identity
and login items, so one never overwrites the other.

---

## Requirements

- **Node.js 20+** and npm
- **Windows 10/11** for the `.exe` installer (the scripts also handle macOS/Linux)
- **Rust toolchain** ([rustup.rs](https://rustup.rs)) — the audio/stealth native
  module (`native-module/`) is compiled per platform and is not committed, so a
  fresh clone builds it once. The install scripts do this automatically when
  `cargo` is present.
- On **Windows**, the **Visual Studio Build Tools** with
  *Desktop development with C++* (the MSVC linker the Rust module needs)
- ~10 GB free disk for a packaged build

First run takes a few minutes longer because of the Rust compile; later builds
reuse it.

---

## Build and install

### Windows (PowerShell)

```powershell
git clone <this-repo> && cd <this-repo>
npm install
powershell -ExecutionPolicy Bypass -File scripts/build-installer.ps1
```

### Git Bash / macOS / Linux

```bash
git clone <this-repo> && cd <this-repo>
npm install
bash scripts/build-installer.sh
```

Both scripts:

1. stop a running instance (the installer cannot replace a live exe)
2. typecheck `electron/` and the renderer
3. build the renderer (`vite`) and the electron bundles (`esbuild`)
4. package with `electron-builder --config electron-builder.soundbar.cjs`
5. copy the installer to your Desktop
6. silently install and launch it

To only produce the installer, pass `--no-install` (bash) / `-NoInstall` (PowerShell).

### Updating later

```bash
git pull
bash scripts/build-installer.sh      # or the .ps1
```

The scripts are idempotent: they rebuild from scratch each time.

---

## Re-branding it as your own app

Name, app id, executable and icon live in **`brand.config.json`**:

```json
{
  "appName": "SoundBar",
  "appId": "com.soundbar.desktop",
  "executableName": "SoundBar",
  "iconDir": "assets/soundbar",
  "secondApp": true
}
```

Change it by hand, or use the helper:

```bash
# Rename only
node scripts/customize-brand.mjs --name "Acme Copilot"

# Rename and use your own logo (png/jpg/webp/svg)
node scripts/customize-brand.mjs --name "Acme Copilot" --logo ./acme-logo.png

# Full control
node scripts/customize-brand.mjs --name "Acme Copilot" --app-id com.acme.copilot --exe AcmeCopilot
```

`--logo` regenerates the entire icon set (taskbar/installer `.ico`, window
PNG, tray template, and the in-app mark) from your image, so nothing is left
looking like the old brand. Then rebuild with the script above.

`secondApp: true` is what makes the build independent (own profile, own
taskbar id, no upstream update feed, local personal-use Pro unlock). Leave it on.

---

## Where your data lives

| | Path |
|---|---|
| Profile (DB, credentials, settings, screenshots) | `%APPDATA%\<appName>` |
| Logs | `Documents\natively_debug.log` |
| Installed app (Windows) | `%LOCALAPPDATA%\Programs\<exeName>` |

API keys are **never** in this repository. They are entered in the app's
Settings and stored encrypted in the profile folder above, per machine.

---

## Before you push your own changes

Run the secret guard; it scans every file git would commit:

```bash
node scripts/check-no-secrets.mjs
```

It exits non-zero if it finds a real-looking key, token or private key.

---

## Project Intel (repository briefs)

Profile → Project Intel reads a public GitHub repository and writes a brief, so
answers about your own projects can name real functions and files. It is built
**locally** on this device:

1. the repository is downloaded as a tarball from GitHub (no clone, no token
   required for public repos),
2. the code is indexed (files, functions, classes, routes with line numbers),
3. your configured AI model writes the brief; if no model is available it falls
   back to a brief generated from the index, so the feature still works.

With your own AI key set in Settings this needs no other account. Optional
settings:

| Variable | Effect |
|---|---|
| `GITHUB_TOKEN` / `GH_TOKEN` | Use a token for private-fork-heavy trees or a higher GitHub allowance |
| `REPO_BRIEFS_PROVIDER=remote` | Use the upstream cloud service instead (needs a Natively API key) |

The briefs are stored in `%APPDATA%\<appName>\repo-briefs\` and are only read
when a question is about one of your repositories.

## What this fork does **not** contain

The `premium/` directory (the Profile Intelligence / Role Insight / Auto Answer
engines) is a **private, proprietary module** and is git-ignored upstream. It is
not part of this repository and must not be published.

What **is** published is `ui/premium/` — the UI panels written for this fork
(Modes manager, Role Insight view, Auto Answer cards, negotiation coaching).
`src/premium/index.tsx` loads `ui/premium/` first and only then the private
`premium/src/`, so a clone builds with a **working Modes panel** and the other
panels even though the proprietary engines are absent. Those engines fail closed:
Pro gates open, features that need them report they are unavailable.
