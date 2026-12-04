#!/usr/bin/env bash
# Build and install the second app (default brand from brand.config.json).
#
#   bash scripts/build-installer.sh            # build + install + launch
#   bash scripts/build-installer.sh --no-install   # only produce the installer
#
# Works in Git Bash on Windows, and on macOS/Linux. On Windows it produces an
# NSIS installer and a portable exe; on macOS it produces a dmg.
#
# It refuses to run while the app is open (the installer cannot replace a
# running exe), runs the typechecks, and copies both artifacts to the Desktop.
set -euo pipefail

cd "$(dirname "$0")/.."

NO_INSTALL=0
for arg in "$@"; do
  case "$arg" in
    --no-install) NO_INSTALL=1 ;;
    *) echo "Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing required tool: $1" >&2; exit 1; }; }
need node
need npm

if [ ! -d node_modules ]; then
  echo "==> Installing dependencies (first run)"
  npm install
fi

# Read brand.config.json without jq.
read_cfg() {
  node -e "const c=require('./brand.config.json');process.stdout.write(String(c.$1||''))"
}
APP_NAME=$(read_cfg appName)
EXE_NAME=$(read_cfg executableName)

echo "==> Building \"$APP_NAME\""

# The Rust native module is built per platform and is git-ignored upstream, so a
# fresh clone has to compile it once. Everything else (better-sqlite3, keytar)
# comes from npm prebuilds.
case "$(uname -s)-$(uname -m)" in
  MINGW*x86_64*|MSYS*x86_64*|CYGWIN*x86_64*) NATIVE_BIN="native-module/index.win32-x64-msvc.node" ;;
  Darwin-arm64) NATIVE_BIN="native-module/index.darwin-arm64.node" ;;
  Darwin-x86_64) NATIVE_BIN="native-module/index.darwin-x64.node" ;;
  Linux-aarch64) NATIVE_BIN="native-module/index.linux-arm64-gnu.node" ;;
  *) NATIVE_BIN="native-module/index.linux-x64-gnu.node" ;;
esac
if [ ! -f "$NATIVE_BIN" ]; then
  echo "==> Native module missing ($NATIVE_BIN)"
  if ! command -v cargo >/dev/null 2>&1; then
    echo "    The Rust toolchain is required to build it: https://rustup.rs" >&2
    echo "    On Windows also install the MSVC build tools (Visual Studio Build Tools, 'Desktop development with C++')." >&2
    exit 1
  fi
  echo "==> Building the native module (first run, this takes a few minutes)"
  npm run build:native
fi

# A running instance must be closed before the installer can replace the exe.
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    taskkill //F //IM "${EXE_NAME}.exe" >/dev/null 2>&1 || true
    ;;
  Darwin)
    pkill -f "${EXE_NAME}.app" >/dev/null 2>&1 || true
    ;;
esac

export VITE_APP_NAME="$APP_NAME"
export SECOND_APP_BUILD=1
export NATIVELY_SOUNDBAR=1

echo "==> Typechecking"
node node_modules/typescript7/lib/tsc.js -p electron/tsconfig.json --noEmit
node node_modules/typescript7/lib/tsc.js -p tsconfig.json --noEmit

echo "==> Building renderer"
npm run build

echo "==> Building electron bundles"
node scripts/build-electron.js

echo "==> Packaging"
rm -rf release-soundbar
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    node_modules/.bin/electron-builder --config electron-builder.soundbar.cjs --win nsis --publish never
    ;;
  Darwin)
    node_modules/.bin/electron-builder --config electron-builder.soundbar.cjs --mac dmg --publish never
    ;;
  *)
    node_modules/.bin/electron-builder --config electron-builder.soundbar.cjs --linux AppImage --publish never
    ;;
esac

echo "==> Copying the installer to the Desktop"
DESKTOP=""
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) DESKTOP="$USERPROFILE/Desktop" ;;
  *) DESKTOP="$HOME/Desktop" ;;
esac
if [ -d "$DESKTOP" ]; then
  for f in release-soundbar/*Setup*.exe release-soundbar/*.dmg release-soundbar/*.AppImage; do
    [ -e "$f" ] && cp -f "$f" "$DESKTOP/" && echo "    -> $DESKTOP/$(basename "$f")"
  done
fi

if [ "$NO_INSTALL" = "1" ]; then
  echo "==> Done. Installer in release-soundbar/"
  exit 0
fi

echo "==> Installing"
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    INSTALLER=$(ls release-soundbar/*Setup*.exe | head -n 1)
    "$INSTALLER" /S
    echo "==> Installed. Launch it from the Desktop shortcut."
    ;;
  Darwin)
    DMG=$(ls release-soundbar/*.dmg | head -n 1)
    echo "==> Built $DMG. Open it and drag the app to Applications."
    ;;
  *)
    echo "==> Built the AppImage in release-soundbar/."
    ;;
esac

