/**
 * Auto Answer on-device model card (personal-use build).
 *
 * Replacement for the private submodule's card: it drives the same
 * `getAutoAnswerModelStatus` / `installAutoAnswerModel` / `removeAutoAnswerModel`
 * IPC and shows the download state and measured savings.
 */
import React, { useCallback, useEffect, useState } from 'react';

interface AutoAnswerModelCardProps {
  icon?: React.ReactNode;
}

type Install =
  | { state: 'unsupported' }
  | { state: 'not_entitled' }
  | { state: 'available'; variant: string; bytes: number }
  | { state: 'downloading'; variant: string; received: number; total: number }
  | { state: 'installed'; variant: string; version: string; dir: string }
  | { state: 'error'; variant: string; error: string; retryable: boolean };

type Savings = {
  after: { usdSaved: number; local: number; judged: number } | null;
};

type Status = { install: Install; savings: Savings; judgeViaNatively?: boolean };

const mb = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(0)} MB`;

export const AutoAnswerModelCard: React.FC<AutoAnswerModelCardProps> = ({ icon }) => {
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);

  const load = useCallback(async () => {
    const fn = window.electronAPI?.getAutoAnswerModelStatus;
    if (!fn) {
      setMissing(true);
      return;
    }
    try {
      setStatus(await fn());
    } catch {
      setMissing(true);
    }
  }, []);

  useEffect(() => {
    void load();
    const off = window.electronAPI?.onAutoAnswerModelProgress?.((install) => {
      setStatus((s) => (s ? { ...s, install: install as Install } : s));
    });
    return () => off?.();
  }, [load]);

  if (missing || !status) return null;

  const install = status.install;
  const sav = status.savings?.after;

  const run = async (fn?: () => Promise<Status>) => {
    if (!fn) return;
    setBusy(true);
    try {
      setStatus(await fn());
    } catch {
      /* the card keeps the last known state */
    } finally {
      setBusy(false);
    }
  };

  let description = 'A small on-device model decides whether a question is meant for you, so the AI judge is called only when it matters.';
  let control: React.ReactNode = null;

  switch (install.state) {
    case 'unsupported':
      description = 'This device cannot run the on-device model. Auto Answer still works with the AI judge.';
      break;
    case 'not_entitled':
      description = 'The on-device model needs Natively Pro and an AI key. Auto Answer still works with the AI judge.';
      break;
    case 'available':
      control = (
        <button type="button" style={btn} disabled={busy}
          onClick={() => void run(window.electronAPI?.installAutoAnswerModel)}>
          Download ({mb(install.bytes)})
        </button>
      );
      break;
    case 'downloading': {
      const pct = install.total > 0 ? Math.round((install.received / install.total) * 100) : 0;
      control = <span style={{ fontSize: 12, color: 'var(--text-secondary, #666)' }}>Downloading {pct}%</span>;
      break;
    }
    case 'installed':
      control = (
        <button type="button" style={btnGhost} disabled={busy}
          onClick={() => void run(window.electronAPI?.removeAutoAnswerModel)}>
          Remove
        </button>
      );
      if (sav && sav.usdSaved > 0) {
        description = `Installed. Saved about $${sav.usdSaved.toFixed(2)} so far across ${sav.local + sav.judged} decisions.`;
      } else {
        description = 'Installed. Decisions run on this device and the AI judge is called only for the unclear ones.';
      }
      break;
    case 'error':
      description = install.error;
      if (install.retryable) {
        control = (
          <button type="button" style={btn} disabled={busy}
            onClick={() => void run(window.electronAPI?.installAutoAnswerModel)}>
            Retry
          </button>
        );
      }
      break;
  }

  return (
    <div style={card}>
      {icon && <span style={iconWrap}>{icon}</span>}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #111)' }}>
          On-device Auto Answer model
        </p>
        <p style={{ margin: '3px 0 0', fontSize: 12, lineHeight: 1.5, color: 'var(--text-secondary, #666)' }}>
          {description}
        </p>
      </div>
      {control}
    </div>
  );
};

const card: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: 14,
  borderRadius: 12,
  border: '1px solid var(--border, rgba(0,0,0,0.1))',
};
const iconWrap: React.CSSProperties = { display: 'flex', color: 'var(--text-secondary, #666)' };
const btn: React.CSSProperties = {
  border: '1px solid var(--border, rgba(0,0,0,0.15))',
  borderRadius: 8,
  padding: '7px 12px',
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
  background: 'var(--bg-item-surface, transparent)',
  color: 'var(--text-primary, #111)',
  whiteSpace: 'nowrap',
};
const btnGhost: React.CSSProperties = { ...btn, color: 'var(--text-secondary, #666)' };
