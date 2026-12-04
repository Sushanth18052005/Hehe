/**
 * Generates the SoundBar icon set from one SVG master.
 *
 * SoundBar shares this source tree with Natively, whose icons are the "N"
 * letterform. That mark is Natively's brand; a second app that wears it reads
 * as the same product. This draws a distinct mark instead: a five-bar sound
 * wave crossing a horizontal bar â€” "sound" over "bar" â€” on a rounded-square
 * tile, in the app's own periwinkle accent.
 *
 * Outputs (assets/soundbar/):
 *   icon.svg                    master
 *   icon_<n>x<n>.png            raster sizes
 *   icon.ico                    multi-size Windows icon (PNG-compressed entries)
 *   icon.png                    512 px tile, for window icons
 *   iconTemplate.png / @2x      monochrome tray mark (16 / 32 px, black + alpha)
 *
 * Run: node scripts/build-soundbar-icons.cjs
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const { loadBrandConfig } = require('./lib/brand-config.cjs');
const OUT = path.resolve(__dirname, '..', loadBrandConfig().iconDir);
fs.mkdirSync(OUT, { recursive: true });

/** Five centred bars of a sound wave, heights peaking in the middle. */
const WAVE = [
  { x: 222, h: 120 },
  { x: 346, h: 240 },
  { x: 470, h: 340 },
  { x: 594, h: 240 },
  { x: 718, h: 120 },
];
const BAR_W = 84;
const MID_Y = 512;

const waveRects = (fill, opacity = 1) =>
  WAVE.map(
    ({ x, h }) =>
      `<rect x="${x}" y="${MID_Y - h / 2}" width="${BAR_W}" height="${h}" rx="42" fill="${fill}" fill-opacity="${opacity}"/>`,
  ).join('');

const COLOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#17171C"/>
      <stop offset="1" stop-color="#09090B"/>
    </linearGradient>
    <linearGradient id="accent" x1="0.1" y1="1" x2="0.9" y2="0">
      <stop offset="0" stop-color="#7C8CFF"/>
      <stop offset="1" stop-color="#C6A6FF"/>
    </linearGradient>
  </defs>
  <rect x="32" y="32" width="960" height="960" rx="228" fill="url(#tile)"/>
  <rect x="33.5" y="33.5" width="957" height="957" rx="226.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="3"/>
  <rect x="196" y="486" width="632" height="52" rx="26" fill="#FFFFFF" fill-opacity="0.10"/>
  ${waveRects('url(#accent)')}
</svg>`;

/** Tray: no tile, no gradient â€” a solid silhouette the OS tints itself. */
const TRAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <rect x="196" y="486" width="632" height="52" rx="26" fill="#000000"/>
  ${waveRects('#000000')}
</svg>`;

/**
 * Small-size variant. At 16 px the five-bar wave collapses into a smudge: the
 * bars are barely a device pixel each and the faint base bar disappears. Three
 * wider, taller bars read as a waveform in one or two pixels per bar, so the
 * tiny sizes get this instead of a downscaled master.
 */
const SMALL_WAVE = [
  { x: 288, h: 170 },
  { x: 442, h: 330 },
  { x: 596, h: 170 },
];
const SMALL_BAR_W = 132;
const smallRects = (fill) =>
  SMALL_WAVE.map(
    ({ x, h }) =>
      `<rect x="${x}" y="${MID_Y - h / 2}" width="${SMALL_BAR_W}" height="${h}" rx="66" fill="${fill}"/>`,
  ).join('');

const SMALL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <linearGradient id="accent2" x1="0.1" y1="1" x2="0.9" y2="0">
      <stop offset="0" stop-color="#7C8CFF"/>
      <stop offset="1" stop-color="#C6A6FF"/>
    </linearGradient>
  </defs>
  <rect x="32" y="32" width="960" height="960" rx="228" fill="#0D0D10"/>
  ${smallRects('url(#accent2)')}
</svg>`;

const SMALL_TRAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  ${smallRects('#000000')}
</svg>`;

/**
 * The in-app mark: white on transparent, matching src/assets/logo.webp (the
 * white "N"). Used where the UI draws the mark as an <img>.
 */
const WHITE_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <rect x="196" y="486" width="632" height="52" rx="26" fill="#FFFFFF"/>
  ${waveRects('#FFFFFF')}
</svg>`;

const PNG_SIZES = [16, 24, 32, 48, 64, 128, 256, 512, 1024];
/** Below this size the three-bar variant is used. */
const SMALL_MAX = 32;

async function writePng(svg, size, file) {
  const buf = await sharp(Buffer.from(svg)).resize(size, size, { fit: 'contain' }).png().toBuffer();
  fs.writeFileSync(file, buf);
  return buf;
}

/** ICO with PNG-compressed entries (Vista+). Width 0 encodes 256. */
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
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(png.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += png.length;
  });

  return Buffer.concat([header, dir, ...entries.map((e) => e.png)]);
}

(async () => {
  fs.writeFileSync(path.join(OUT, 'source.svg'), COLOR_SVG + '\n');
  fs.writeFileSync(path.join(OUT, 'source-small.svg'), SMALL_SVG + '\n');
  fs.writeFileSync(path.join(OUT, 'tray-source.svg'), TRAY_SVG + '\n');

  const icoEntries = [];
  for (const size of PNG_SIZES) {
    const svg = size <= SMALL_MAX ? SMALL_SVG : COLOR_SVG;
    const png = await writePng(svg, size, path.join(OUT, `icon_${size}x${size}.png`));
    if (size <= 256) icoEntries.push({ size, png });
  }
  fs.copyFileSync(path.join(OUT, 'icon_512x512.png'), path.join(OUT, 'icon.png'));
  fs.writeFileSync(path.join(OUT, 'icon.ico'), packIco(icoEntries));

  await writePng(SMALL_TRAY_SVG, 16, path.join(OUT, 'iconTemplate.png'));
  await writePng(SMALL_TRAY_SVG, 32, path.join(OUT, 'iconTemplate@2x.png'));

  // Renderer-side mark, built beside the source it is imported from.
  const whiteBuf = await sharp(Buffer.from(WHITE_MARK_SVG)).resize(512, 512, { fit: 'contain' }).webp({ quality: 92, alphaQuality: 100 }).toBuffer();
  const rendererOut = path.resolve(__dirname, '..', 'src', 'assets', 'logo-brand.webp');
  fs.writeFileSync(rendererOut, whiteBuf);
  console.log('wrote renderer mark: ' + rendererOut);

  const sizes = fs.readdirSync(OUT).map((f) => `${f} ${fs.statSync(path.join(OUT, f)).size}b`);
  console.log('wrote:\n  ' + sizes.join('\n  '));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});


