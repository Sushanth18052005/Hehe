/**
 * Single source of truth for the second app's brand (name, app id, executable,
 * icon folder). Read by the renderer build, the electron build and the
 * electron-builder config so a rename happens in one place.
 *
 * `secondApp: true` is what makes this build independent from Natively at
 * runtime: its own userData folder, own AppUserModelID, own login item, no
 * upstream update feed, and the local personal-use Pro unlock (see
 * electron/utils/appIdentity.ts and electron/services/proAccess.ts).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const FILE = path.join(ROOT, 'brand.config.json');

const DEFAULTS = {
  appName: 'SoundBar',
  appId: 'com.soundbar.desktop',
  executableName: 'SoundBar',
  iconDir: 'assets/soundbar',
  secondApp: true,
};

function loadBrandConfig(rootDir = ROOT) {
  const file = path.join(rootDir, 'brand.config.json');
  let parsed = {};
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    parsed = {};
  }
  const cfg = { ...DEFAULTS, ...parsed };
  // A name with spaces must not leak into paths or the exe name.
  cfg.executableName = String(cfg.executableName || cfg.appName)
    .replace(/[^A-Za-z0-9._-]+/g, '')
    .trim() || DEFAULTS.executableName;
  cfg.iconDir = String(cfg.iconDir || DEFAULTS.iconDir).replace(/\\/g, '/');
  cfg.secondApp = cfg.secondApp !== false;
  return cfg;
}

module.exports = { loadBrandConfig, DEFAULTS, ROOT };
