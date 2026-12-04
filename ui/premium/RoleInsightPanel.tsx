/**
 * Role Insight panel (personal-use build).
 *
 * The real component lives in the private premium submodule, which is not in a
 * source download. This replacement keeps the section useful: it runs the same
 * `roleInsight:*` IPC (analyse, report, corrections, clarifications) and shows
 * the report the premium RoleInsightEngine returns.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { failureText } from '../../src/lib/proRefusal.mjs';

interface RoleInsightPanelProps {
  hasAccess: boolean;
  onNeedUpgrade: () => void;
  onGoToProfile: () => void;
}

type Req = {
  id: string;
  text?: string;
  category?: string;
  priority?: string;
  mandatory?: boolean;
  excluded?: boolean;
};
type Assessment = {
  requirementId: string;
  status?: string;
  rationale?: string;
};
type Report = {
  analysis?: {
    summary?: string;
    roleAlignment?: string;
    evidenceConfidence?: string;
    hardGateStatus?: string;
    status?: string;
    coverage?: { weightedCoverage?: number | null; unresolvedCount?: number };
  };
  requirements?: Req[];
  assessments?: Assessment[];
  clarifications?: Array<{ requirementId?: string; question?: string }>;
  outdated?: boolean;
};

const STATUS_LABEL: Record<string, string> = {
  proven: 'Proven',
  transferable: 'Transferable',
  needs_evidence: 'Needs evidence',
  confirmed_gap: 'Gap',
  requirement_not_met: 'Not met',
  preferred: 'Preferred',
};
const STATUS_COLOR: Record<string, string> = {
  proven: '#1a7f37',
  transferable: '#8a6d1a',
  needs_evidence: '#8a5a1a',
  confirmed_gap: '#a12622',
  requirement_not_met: '#a12622',
  preferred: '#666',
};
const ALIGNMENT_LABEL: Record<string, string> = {
  strong: 'Strong match',
  good: 'Good match',
  mixed: 'Mixed match',
  limited: 'Limited match',
  insufficient_information: 'Not enough information',
};

export const RoleInsightPanel: React.FC<RoleInsightPanelProps> = ({
  hasAccess,
  onNeedUpgrade,
  onGoToProfile,
}) => {
  const [report, setReport] = useState<Report | null>(null);
  const [analysing, setAnalysing] = useState(false);
  const [stage, setStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [answerFor, setAnswerFor] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await window.electronAPI?.roleInsightGetReport?.();
      if (r?.success && r.report) setReport(r.report as Report);
    } catch {
      /* no report yet */
    }
  }, []);

  useEffect(() => {
    if (!hasAccess) return;
    void load();
    const off = window.electronAPI?.onRoleInsightProgress?.((p) => {
      setAnalysing(Boolean(p?.analysing));
      setStage(p?.stage ?? null);
    });
    return () => off?.();
  }, [hasAccess, load]);

  const analyse = async () => {
    setError(null);
    setAnalysing(true);
    try {
      const r = await window.electronAPI?.roleInsightAnalyse?.({});
      if (r?.success && r.report) setReport(r.report as Report);
      else if (r?.missingSources && r.missingSources.length) {
        setError('Add a résumé and a job description first.');
      } else if (r?.error) setError(failureText(r, 'Analysis failed.'));
    } catch (e: any) {
      setError(e?.message ?? 'Analysis failed.');
    } finally {
      setAnalysing(false);
      setStage(null);
    }
  };

  const sendClarification = async (requirementId: string) => {
    const text = answer.trim();
    if (!text) return;
    try {
      const r = await window.electronAPI?.roleInsightAnswerClarification?.({
        analysisId: (report as any)?.analysis?.id ?? '',
        requirementId,
        answer: text,
      });
      if (r?.success && r.report) {
        setReport(r.report as Report);
        setAnswer('');
        setAnswerFor(null);
      } else if (r?.error) {
        setError(failureText(r, 'Could not save that answer.'));
      }
    } catch (e: any) {
      setError(e?.message ?? 'Could not save that answer.');
    }
  };

  if (!hasAccess) {
    return (
      <div style={card}>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--pi-secondary, #666)' }}>
          Role Insight shows how well your résumé matches a role, where the gaps are, and what to be ready for.
        </p>
        <button type="button" style={primaryBtn} onClick={onNeedUpgrade}>
          Unlock with Natively Pro
        </button>
      </div>
    );
  }

  const a = report?.analysis;
  const coverage = a?.coverage?.weightedCoverage;
  const byId = new Map((report?.assessments ?? []).map((x) => [x.requirementId, x]));
  const reqs = (report?.requirements ?? []).filter((r) => !r.excluded).slice(0, 12);

  return (
    <div style={card}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" style={primaryBtn} onClick={() => void analyse()} disabled={analysing}>
          {analysing ? stage ?? 'Analysing…' : report ? 'Re-analyse my fit' : 'Analyse my fit'}
        </button>
        {a?.roleAlignment && (
          <span style={{ ...badge, color: 'var(--pi-text, #111)' }}>
            {ALIGNMENT_LABEL[a.roleAlignment] ?? a.roleAlignment}
          </span>
        )}
        {typeof coverage === 'number' && (
          <span style={{ ...badge, color: 'var(--pi-text, #111)' }}>
            {Math.round(coverage * 100)}% coverage
          </span>
        )}
      </div>

      {error && <p style={{ margin: '10px 0 0', fontSize: 12, color: '#a12622' }}>{error}</p>}
      {!report && !analysing && !error && (
        <p style={{ margin: '10px 0 0', fontSize: 12, color: 'var(--pi-secondary, #666)' }}>
          Add a résumé and a job description in{' '}
          <button type="button" style={linkBtn} onClick={onGoToProfile}>Profile</button>, then analyse.
        </p>
      )}

      {a?.summary && (
        <p style={{ margin: '12px 0 0', fontSize: 13, lineHeight: 1.5, color: 'var(--pi-text, #111)' }}>
          {a.summary}
          {report?.outdated && (
            <span style={{ color: '#8a5a1a' }}> Your profile or job description changed since this analysis.</span>
          )}
        </p>
      )}

      {reqs.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'grid', gap: 6 }}>
          {reqs.map((r) => {
            const st = byId.get(r.id)?.status ?? 'needs_evidence';
            return (
              <li key={r.id} style={row}>
                <span style={{ fontSize: 13, color: 'var(--pi-text, #111)', flex: 1 }}>{r.text ?? r.category}</span>
                {r.priority && (
                  <span style={{ fontSize: 11, color: 'var(--pi-secondary, #666)' }}>{r.priority}</span>
                )}
                <span style={{ fontSize: 11, fontWeight: 600, color: STATUS_COLOR[st] ?? '#666' }}>
                  {STATUS_LABEL[st] ?? st}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {(report?.clarifications ?? []).length > 0 && (
        <div style={{ marginTop: 14 }}>
          <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 600, color: 'var(--pi-text, #111)' }}>
            Confirm details to tighten the match
          </p>
          {(report?.clarifications ?? []).slice(0, 3).map((c, i) => {
            const rid = c.requirementId ?? `q${i}`;
            return (
              <div key={rid} style={{ marginTop: 8 }}>
                <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--pi-secondary, #666)' }}>{c.question}</p>
                {answerFor === rid ? (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      style={input}
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Type your answer"
                    />
                    <button type="button" style={smallBtn} onClick={() => void sendClarification(rid)}>Save</button>
                  </div>
                ) : (
                  <button type="button" style={linkBtn} onClick={() => { setAnswerFor(rid); setAnswer(''); }}>
                    Answer this
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const card: React.CSSProperties = {
  border: '1px solid var(--pi-border, rgba(0,0,0,0.12))',
  borderRadius: 12,
  padding: 16,
  background: 'var(--pi-card, transparent)',
};
const primaryBtn: React.CSSProperties = {
  border: 'none',
  borderRadius: 8,
  padding: '8px 14px',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  background: 'var(--pi-accent, #111)',
  color: 'var(--pi-accent-text, #fff)',
};
const smallBtn: React.CSSProperties = { ...primaryBtn, padding: '6px 10px', fontSize: 12 };
const linkBtn: React.CSSProperties = {
  border: 'none',
  background: 'none',
  padding: 0,
  fontSize: 12,
  cursor: 'pointer',
  color: 'var(--pi-accent, #2563eb)',
  textDecoration: 'underline',
};
const badge: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  border: '1px solid var(--pi-border, rgba(0,0,0,0.15))',
  borderRadius: 999,
  padding: '3px 9px',
};
const row: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '7px 10px',
  border: '1px solid var(--pi-border, rgba(0,0,0,0.09))',
  borderRadius: 8,
};
const input: React.CSSProperties = {
  flex: 1,
  fontSize: 12,
  padding: '6px 8px',
  borderRadius: 6,
  border: '1px solid var(--pi-border, rgba(0,0,0,0.15))',
  background: 'transparent',
  color: 'var(--pi-text, #111)',
};
