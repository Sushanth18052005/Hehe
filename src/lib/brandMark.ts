/**
 * The brand mark as an image, per build.
 *
 * Natively's is the white "N" (src/assets/logo.webp). The second app's is
 * src/assets/logo-brand.webp, which scripts/build-soundbar-icons.cjs generates
 * from the icon master and which `customize-brand.mjs --logo` overwrites when a
 * user supplies their own. Keeping one fixed path means a custom logo needs no
 * source edit — only the asset changes.
 */
import nativelyMark from '../assets/logo.webp';
import brandLogo from '../assets/logo-brand.webp';
import { IS_SOUNDBAR } from './brand';

export const brandMark: string = IS_SOUNDBAR ? brandLogo : nativelyMark;
