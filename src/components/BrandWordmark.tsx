import React from 'react';
import { NativelyWordmark } from './NativelyWordmark';
import { IS_SOUNDBAR, BRAND_NAME } from '../lib/brand';
import { SoundBarLogoMark } from './SoundBarLogoMark';

/**
 * The launcher's brand header.
 *
 * Natively draws its lowercase wordmark SVG. SoundBar has no wordmark file —
 * inventing one in Natively's proprietary typeface is not possible and a
 * lookalike would be worse — so it pairs the wave mark with the name set in the
 * app's own UI type. Both take `currentColor`/theme text colour, so the header
 * behaves the same in light and dark.
 */
export const BrandWordmark: React.FC<{
    height?: number;
    className?: string;
}> = ({ height = 27, className = '' }) => {
    if (!IS_SOUNDBAR) return <NativelyWordmark height={height} className={className} />;
    return (
        <span
            className={className}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: height * 0.36,
                height,
                lineHeight: 1,
            }}
        >
            <SoundBarLogoMark size={height * 0.92} />
            <span
                style={{
                    fontSize: height * 0.82,
                    fontWeight: 600,
                    letterSpacing: '-0.025em',
                }}
            >
                {BRAND_NAME}
            </span>
        </span>
    );
};
