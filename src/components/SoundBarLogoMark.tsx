import React from 'react';

/**
 * SoundBar logomark as inline SVG: a five-bar sound wave crossing a horizontal
 * bar. Same geometry as the app icon (scripts/build-soundbar-icons.cjs), drawn
 * with currentColor so it inherits whatever colour its container sets.
 */
export const SoundBarLogoMark: React.FC<{
    size?: number;
    className?: string;
}> = ({ size = 18, className = '' }) => {
    const wave: Array<[number, number]> = [
        [222, 120],
        [346, 240],
        [470, 340],
        [594, 240],
        [718, 120],
    ];
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 1024 1024"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-hidden="true"
            style={{ flexShrink: 0 }}
        >
            <rect x="196" y="486" width="632" height="52" rx="26" fill="currentColor" />
            {wave.map(([x, h]) => (
                <rect
                    key={x}
                    x={x}
                    y={512 - h / 2}
                    width="84"
                    height={h}
                    rx="42"
                    fill="currentColor"
                />
            ))}
        </svg>
    );
};
