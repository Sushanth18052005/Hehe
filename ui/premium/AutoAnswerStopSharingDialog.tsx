/**
 * Auto Answer stop-sharing dialog (personal-use build): the private submodule's
 * component. Turning sharing off keeps Auto Answer only while Natively Pro is
 * active.
 */
import React from 'react';
import { Modal } from './AutoAnswerAccessDialog';

interface AutoAnswerStopSharingDialogProps {
  open: boolean;
  busy: boolean;
  freeBySharing: boolean;
  onOpenChange: (open: boolean) => void;
  onStop: () => void | Promise<void>;
  onUpgrade: () => void;
}

export const AutoAnswerStopSharingDialog: React.FC<AutoAnswerStopSharingDialogProps> = ({
  open,
  busy,
  freeBySharing,
  onOpenChange,
  onStop,
  onUpgrade,
}) => {
  if (!open) return null;
  return (
    <Modal onClose={() => onOpenChange(false)}>
      <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Stop sharing transcripts?</h2>
      <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.55, color: 'var(--text-secondary, #555)' }}>
        {freeBySharing
          ? 'Auto Answer is free while transcript sharing is on. If you stop sharing, Auto Answer turns off unless you have Natively Pro.'
          : 'Shared transcripts are scrubbed of emails, links and numbers on your device before they are sent.'}
      </p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
        <button type="button" style={ghost} disabled={busy} onClick={() => onOpenChange(false)}>
          Keep sharing
        </button>
        {freeBySharing && (
          <button type="button" style={ghost} onClick={onUpgrade}>See plans</button>
        )}
        <button type="button" style={primary} disabled={busy} onClick={() => void onStop()}>
          {busy ? 'Stopping…' : 'Stop sharing'}
        </button>
      </div>
    </Modal>
  );
};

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
