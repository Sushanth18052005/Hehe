/**
 * Build-time brand identity for the renderer.
 *
 * One source tree ships two apps. Natively is the default; the SoundBar
 * packaging build bakes VITE_APP_NAME=SoundBar (see electron-builder.soundbar.cjs
 * and vite.config.mts), which is the only thing that flips this. Reading it here
 * keeps the switch in one place instead of scattering `import.meta.env` checks
 * through components.
 *
 * This is display text only. The things that must not be Natively's — profile
 * dir, AppUserModelID, login item, update feed — are decided in main by
 * utils/appIdentity.ts, not here.
 */
const rawName = String((import.meta as any).env?.VITE_APP_NAME || '').trim();

export const IS_SOUNDBAR = rawName.toLowerCase() === 'soundbar';
export const BRAND_NAME = IS_SOUNDBAR ? 'SoundBar' : 'Natively';
