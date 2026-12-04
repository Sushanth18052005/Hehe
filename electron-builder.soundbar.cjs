/**
 * electron-builder config for the independent second application.
 *
 * Name, app id, executable and icon come from brand.config.json, so renaming
 * or re-logoing the app is one file (or one `customize-brand.mjs` run), not a
 * hunt through this config. See scripts/build-installer.sh / .ps1, which set the
 * matching build env and run electron-builder with this file.
 */
const base = require('./package.json');
const { loadBrandConfig } = require('./scripts/lib/brand-config.cjs');

const brand = loadBrandConfig(__dirname);
const iconDir = brand.iconDir;

/** @type {import('electron-builder').Configuration} */
module.exports = {
  ...base.build,
  appId: brand.appId,
  productName: brand.appName,
  generateUpdatesFilesForAllChannels: false,
  // No update feed: this app must never download an upstream Natively build.
  publish: [],
  // The repository's own hooks rebuild native addons from source (MSVC) and
  // sign; this build reuses the already-built Electron binaries on the machine.
  beforePack: './scripts/soundbar/before-pack.cjs',
  afterPack: './scripts/soundbar/after-pack.cjs',
  afterAllArtifactBuild: './scripts/soundbar/after-all-artifacts.cjs',
  extraMetadata: {
    productName: brand.appName,
  },
  directories: {
    ...(base.build.directories || {}),
    output: 'release-soundbar',
  },
  win: {
    ...(base.build.win || {}),
    icon: `${iconDir}/icon.ico`,
    executableName: brand.executableName,
    artifactName: '${productName}-${version}-${arch}.${ext}',
    target: [
      { target: 'dir', arch: ['x64'] },
      { target: 'portable', arch: ['x64'] },
    ],
  },
  nsis: {
    ...(base.build.nsis || {}),
    artifactName: '${productName}-Setup-${version}.${ext}',
    installerIcon: `${iconDir}/icon.ico`,
    uninstallerIcon: `${iconDir}/icon.ico`,
    installerHeaderIcon: `${iconDir}/icon.ico`,
  },
  mac: {
    ...(base.build.mac || {}),
    icon: `${iconDir}/icon.png`,
    artifactName: '${productName}-${version}-${arch}.${ext}',
    extendInfo: {
      ...((base.build.mac || {}).extendInfo || {}),
      CFBundleDisplayName: brand.appName,
    },
  },
};
