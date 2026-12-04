/**
 * Re-brand the second app: name, app id, executable, and (optionally) a logo.
 *
 *   node scripts/customize-brand.mjs --name "Acme Copilot"
 *   node scripts/customize-brand.mjs --name "Acme Copilot" --logo path/to/logo.png
 *   node scripts/customize-brand.mjs --app-id com.acme.copilot --exe AcmeCopilot
 *
 * Writes brand.config.json (read by the renderer build, the electron build and
 * electron-builder) and, when a logo is given, regenerates the whole icon set
 * plus the in-app mark so the taskbar, installer, tray and UI all match.
 *
 * A logo may be any image sharp can read (png, jpg, webp, svg). For the tray a
 * monochrome silhouette is derived from it (its alpha if it has one, otherwise
 * its luminance), because the OS tints template icons itself.
 *
 * After running, rebuild and reinstall:
 *   bash scripts/build-installer.sh        (Git Bash / macOS / Linux)
 *   powershell -File scripts/build-installer.ps1   (Windows)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_FILE = path.join(ROOT, 'brand.config.json');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      out[key] = next;
      i++;
    } else {
      out[key] = true;
    }
  }
  return out;
}

function sanitizeExe(name) {
  return String(name).replace(/[^A-Za-z0-9._-]+/g, '').trim();
}

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch {
    return {};
  }
}

const PNG_SIZES = [16, 24, 32, 48, 64, 128, 256, 512, 1024];

/** Multi-size Windows ICO with PNG-compressed entries (width 0 = 256). */
function packIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = header.length + dir.length;
  entries.forEach(({ size, png }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(png.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += png.length;
  });
  return Buffer.concat([header, dir, ...entries.map((e) => e.png)]);
}

/** Solid-black silhouette with the source's alpha (or luminance) as opacity. */
async function traySilhouette(source, size) {
  const { data, info } = await sharp(source)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px = size * size;
  // Does the source carry real transparency, or is it an opaque tile?
  let translucent = 0;
  let lumSum = 0;
  for (let i = 0, p = 0; p < px; p++, i += info.channels) {
    const a = info.channels === 4 ? data[i + 3] : 255;
    if (a < 250) translucent++;
    const r = data[i];
    const g = info.channels > 1 ? data[i + 1] : r;
    const b = info.channels > 2 ? data[i + 2] : r;
    lumSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const hasAlpha = info.channels === 4 && translucent > px * 0.05;
  // An opaque logo is either ink-on-light or ink-on-dark. Pick the polarity that
  // makes the INK opaque: dark art on a light field, or bright art on a dark one.
  const meanLum = lumSum / px;
  const invertLum = meanLum > 127;

  const rgba = Buffer.alloc(px * 4);
  for (let i = 0, p = 0; p < px; p++, i += info.channels) {
    const r = data[i];
    const g = info.channels > 1 ? data[i + 1] : r;
    const b = info.channels > 2 ? data[i + 2] : r;
    const a = info.channels === 4 ? data[i + 3] : 255;
    const lum = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
    const shape = invertLum ? 255 - lum : lum;
    rgba[p] = 0;
    rgba[p + 1] = 0;
    rgba[p + 2] = 0;
    rgba[p + 3] = hasAlpha ? a : shape;
  }
  return sharp(rgba, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer();
}

async function generateFromLogo(logoPath, iconDir, markOut) {
  const src = path.resolve(process.cwd(), logoPath);
  if (!fs.existsSync(src)) throw new Error(`Logo not found: ${src}`);
  fs.mkdirSync(iconDir, { recursive: true });

  const entries = [];
  for (const size of PNG_SIZES) {
    const png = await sharp(src)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(iconDir, `icon_${size}x${size}.png`), png);
    if (size <= 256) entries.push({ size, png });
  }
  fs.copyFileSync(path.join(iconDir, 'icon_512x512.png'), path.join(iconDir, 'icon.png'));
  fs.writeFileSync(path.join(iconDir, 'icon.ico'), packIco(entries));

  fs.writeFileSync(path.join(iconDir, 'iconTemplate.png'), await traySilhouette(src, 16));
  fs.writeFileSync(path.join(iconDir, 'iconTemplate@2x.png'), await traySilhouette(src, 32));

  // In-app mark: white version for dark UI. Preserve the logo's own alpha.
  const mark = await sharp(src)
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 92, alphaQuality: 100 })
    .toBuffer();
  fs.mkdirSync(path.dirname(markOut), { recursive: true });
  fs.writeFileSync(markOut, mark);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cfg = readConfig();

  if (args.name) cfg.appName = String(args.name).trim();
  if (args['app-id']) cfg.appId = String(args['app-id']).trim();
  if (args.exe) cfg.executableName = sanitizeExe(args.exe);
  else if (args.name && !args['app-id'] && !args.exe) {
    // A new name implies a matching exe, unless one was pinned before.
    cfg.executableName = sanitizeExe(cfg.appName) || 'App';
  }
  if (!args['app-id'] && args.name && !args.exe) {
    const slug = sanitizeExe(cfg.appName).toLowerCase();
    if (slug) cfg.appId = `com.${slug}.desktop`;
  }
  cfg.secondApp = cfg.secondApp !== false;
  if (!cfg.iconDir) cfg.iconDir = 'assets/soundbar';

  if (!cfg.appName) {
    console.error('Nothing to do. Pass --name "Your App" (and optionally --logo, --app-id, --exe).');
    process.exit(1);
  }

  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2) + '\n');

  if (args.logo) {
    const iconDir = path.join(ROOT, cfg.iconDir);
    const markOut = path.join(ROOT, 'src', 'assets', 'logo-brand.webp');
    await generateFromLogo(String(args.logo), iconDir, markOut);
    console.log(`Icon set and in-app mark regenerated from ${args.logo}`);
  }

  console.log(JSON.stringify(cfg, null, 2));
  console.log('\nRebuild the installer:');
  console.log('  bash scripts/build-installer.sh');
  console.log('  powershell -File scripts/build-installer.ps1');
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
