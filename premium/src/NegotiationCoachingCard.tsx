/**
 * Negotiation coaching card (personal-use build).
 *
 * The live negotiation channel sends a coaching payload from the premium
 * LiveNegotiationAdvisor; this card shows the tactic, the exact script, the
 * offer/target and the optional silence timer.
 */
import React, { useEffect, useRef, useState } from 'react';

interface NegotiationCoachingCardProps {
  tacticalNote: string;
  exactScript: string;
  showSilenceTimer: boolean;
  phase: string;
  theirOffer: number | null;
  yourTarget: number | null;
  currency: string;
  interfaceTheme?: string;
  isLightTheme?: boolean;
  onSilenceTimerEnd?: () => void;
}

const SILENCE_SECONDS = 8;

const money = (v: number | null, currency: string): string => {
  if (v === null || !Number.isFinite(v)) return '—';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(v);
  } catch {
    return `${currency || '$'}${Math.round(v)}`;
  }
};

export const NegotiationCoachingCard: React.FC<NegotiationCoachingCardProps> = ({
  tacticalNote,
  exactScript,
  showSilenceTimer,
  phase,
  theirOffer,
  yourTarget,
  currency,
  interfaceTheme,
  isLightTheme,
  onSilenceTimerEnd,
}) => {
  const [left, setLeft] = useState(SILENCE_SECONDS);
  const fired = useRef(false);

  useEffect(() => {
    if (!showSilenceTimer) return;
    fired.current = false;
    setLeft(SILENCE_SECONDS);
    const t = setInterval(() => setLeft((n) => (n <= 1 ? 0 : n - 1)), 1000);
    return () => clearInterval(t);
  }, [showSilenceTimer, exactScript]);

  useEffect(() => {
    if (showSilenceTimer && left === 0 && !fired.current) {
      fired.current = true;
      onSilenceTimerEnd?.();
    }
  }, [left, showSilenceTimer, onSilenceTimerEnd]);

  const light = isLightTheme ?? interfaceTheme === 'light';

  return (
    <div
      style={{
        ...card,
        background: light ? '#fffdf7' : 'rgba(24,24,27,0.96)',
        color: light ? '#1a1a1a' : '#f4f4f5',
        borderColor: light ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.14)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6, opacity: 0.65 }}>
          Negotiation · {phase || 'coaching'}
        </span>
      </div>

      {tacticalNote && (
        <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.5, fontWeight: 600 }}>{tacticalNote}</p>
      )}

      {exactScript && (
        <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.55 }}>
          <span style={{ opacity: 0.6 }}>Say: </span>
          <span style={{ fontStyle: 'italic' }}>&ldquo;{exactScript}&rdquo;</span>
        </p>
      )}

      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 12 }}>
          <span style={{ opacity: 0.6 }}>Their offer </span>
          <strong>{money(theirOffer, currency)}</strong>
        </div>
        <div style={{ fontSize: 12 }}>
          <span style={{ opacity: 0.6 }}>Your target </span>
          <strong>{money(yourTarget, currency)}</strong>
        </div>
      </div>

      {showSilenceTimer && left > 0 && (
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ height: 4, flex: 1, borderRadius: 999, background: light ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)' }}>
            <div
              style={{
                height: '100%',
                width: `${(left / SILENCE_SECONDS) * 100}%`,
                borderRadius: 999,
                background: light ? '#1a1a1a' : '#e4e4e7',
                transition: 'width 1s linear',
              }}
            />
          </div>
          <span style={{ fontSize: 11, opacity: 0.7 }}>{left}s silence</span>
        </div>
      )}
    </div>
  );
};

const card: React.CSSProperties = {
  borderRadius: 12,
  border: '1px solid',
  padding: 14,
  maxWidth: 560,
  boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
};
