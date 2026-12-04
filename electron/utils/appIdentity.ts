/**
 * Runtime identity for the second app built from this source tree.
 *
 * Natively is the upstream app. This repo can also be built as a second,
 * independent app ("SoundBar" by default) whose name, app id and icon come from
 * brand.config.json. The build bakes the brand into `process.env.NATIVELY_BRAND_*`
 * literals (scripts/build-electron.js `define`), so the decision does not depend
 * on the executable being named "soundbar".
 *
 * IMPORTANT: read those as literal `process.env.X` member expressions, never
 * through a dynamic key like `env(name)`. esbuild's `define` only rewrites the
 * literal form; a dynamic read leaves the real (unset) variable and the baked
 * brand is lost.
 *
 * isSecondApp() controls: a separate profile dir, a separate AppUserModelID, a
 * separate login item, the upstream update feed being disabled, and the local
 * personal-use Pro unlock.
 *
 * Pure where possible: no electron import, so identity decisions are
 * unit-testable and safe to call before the app is ready.
 */

export const NATIVELY_APP_NAME = 'Natively';

/**
 * True for the second-app build.
 *
 * Priority: the build-time brand flag (authoritative), then the dev opt-in
 * `NATIVELY_SOUNDBAR=1`, then a legacy executable-name check so an already
 * installed SoundBar keeps working with an older bundle.
 */
export function isSecondApp(
  execPath: string = typeof process !== 'undefined' ? process.execPath : '',
): boolean {
  try {
    if (process.env.NATIVELY_BRAND_SECOND_APP === '1') return true;
    if (process.env.NATIVELY_BRAND_SECOND_APP === '0') return false;
  } catch {
    /* process.env unavailable: fall through */
  }
  try {
    if (process.env.NATIVELY_SOUNDBAR === '1') return true;
  } catch {
    /* ignore */
  }
  const base = String(execPath || '').replace(/\\/g, '/').split('/').pop() ?? '';
  return base.toLowerCase().startsWith('soundbar');
}

/** Back-compat alias for the earlier, SoundBar-specific name. */
export const isSoundBarRuntime = isSecondApp;

/** The name the OS, tray, windows and permission prompts should show. */
export function appDisplayName(
  execPath: string = typeof process !== 'undefined' ? process.execPath : '',
): string {
  if (!isSecondApp(execPath)) return NATIVELY_APP_NAME;
  try {
    return process.env.NATIVELY_BRAND_NAME || 'SoundBar';
  } catch {
    return 'SoundBar';
  }
}

/** The executable base name (used for the profile folder and login item). */
export function appExecutableName(
  execPath: string = typeof process !== 'undefined' ? process.execPath : '',
): string {
  if (!isSecondApp(execPath)) return NATIVELY_APP_NAME;
  try {
    return process.env.NATIVELY_BRAND_EXE || 'SoundBar';
  } catch {
    return 'SoundBar';
  }
}

/** The isolated profile dir name the second app uses (never Natively's). */
export function secondAppProfileDirName(): string {
  return appExecutableName();
}

/** The Windows AppUserModelID (taskbar grouping + NSIS shortcut identity). */
export function secondAppAppId(): string {
  try {
    return process.env.NATIVELY_BRAND_APP_ID || 'com.soundbar.desktop';
  } catch {
    return 'com.soundbar.desktop';
  }
}

/** The icon folder inside assets/, from brand.config.json. */
export function brandIconDir(): string {
  try {
    return (process.env.NATIVELY_BRAND_ICON_DIR || 'assets/soundbar').replace(/\\/g, '/');
  } catch {
    return 'assets/soundbar';
  }
}
