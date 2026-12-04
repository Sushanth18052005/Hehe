/**
 * Auto Answer access dialog (personal-use build): the private submodule's
 * component, reduced to the decisions Settings actually asks for — turn Auto
 * Answer on, share transcripts, or go to Plans.
 */
import React from 'react';

interface AutoAnswerAccessDialogProps {
  open: boolean;
  proOptIn: boolean;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onUpgrade: () => void;
  intro: boolean;
  sharingOn: boolean;
  onTurnOn: () => void | Promise<void>;
}

export const AutoAnswerAccessDialog: React.FC<AutoAnswerAccessDialogProps> = ({
  open,
  proOptIn,
  busy,
  onOpenChange,
  onUpgrade,
  intro,
  sharingOn,
  onTurnOn,
}) => {
  if (!open) return null;

  const title = proOptIn
    ? 'Auto Answer is part of Natively Pro'
    : intro
      ? 'Turn on Auto Answer?'
      : 'Auto Answer';
  const body = proOptIn
    ? 'Answers appear on their own the moment a question is meant for you. Natively Pro includes it; without Pro you can keep it free by sharing the transcripts of the meetings where it runs.'
    : 'Auto Answer answers when the other person finishes a question meant for you, and stays quiet otherwise. Without Pro it is free while transcript sharing is on.';

  return (
    <Modal onClose={() => onOpenChange(false)}>
      <h2 style={titleStyle}>{title}</h2>
      <p style={bodyStyle}>{body}</p>
      {sharingOn && !proOptIn && (
        <p style={{ ...bodyStyle, color: '#1a7f37' }}>Transcript sharing is on, so Auto Answer stays free.</p>
      )}
      <div style={actions}>
        <button type="button" style={ghost} disabled={busy} onClick={() => onOpenChange(false)}>
          Not now
        </button>
        {proOptIn ? (
          <button type="button" style={primary} onClick={onUpgrade}>See plans</button>
        ) : (
          <button type="button" style={primary} disabled={busy} onClick={() => void onTurnOn()}>
            {busy ? 'Turning on…' : 'Turn on Auto Answer'}
          </button>
        )}
      </div>
    </Modal>
  );
};

/** Shared modal shell for this file and the stop-sharing dialog. */
export function Modal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={overlay} role="presentation" onClick={onClose}>
      <div style={panel} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 1000,
  background: 'rgba(0,0,0,0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
};
const panel: React.CSSProperties = {
  width: '100%',
  maxWidth: 440,
  borderRadius: 14,
  padding: 20,
  background: 'var(--bg-card, #fff)',
  color: 'var(--text-primary, #111)',
  border: '1px solid var(--border, rgba(0,0,0,0.12))',
  boxShadow: '0 20px 60px rgba(0,0,0,0.28)',
};
const titleStyle: React.CSSProperties = { margin: 0, fontSize: 16, fontWeight: 600 };
const bodyStyle: React.CSSProperties = { margin: '8px 0 0', fontSize: 13, lineHeight: 1.55, color: 'var(--text-secondary, #555)' };
const actions: React.CSSProperties = { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 };
const primary: React.CSSProperties = {
  border: 'none',
  borderRadius: 8,
  padding: '8px 14px',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  background: 'var(--text-primary, #111)',
  color: 'var(--bg-card, #fff)',
};
const ghost: React.CSSProperties = {
  border: '1px solid var(--border, rgba(0,0,0,0.15))',
  borderRadius: 8,
  padding: '8px 14px',
  fontSize: 13,
  cursor: 'pointer',
  background: 'transparent',
  color: 'var(--text-secondary, #555)',
};
