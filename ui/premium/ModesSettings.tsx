/**
 * ModesSettings â€” the Modes Manager (personal-use build).
 *
 * The real component lives in the private premium submodule, which a source
 * download does not contain; without it the loader falls back to a null
 * component and pressing "Modes" opened an empty modal. This is a working
 * manager built on the existing `modes:*` IPC, so the panel is real:
 *
 *   - list every mode, with the active one marked
 *   - create a mode from a template (Pro), activate / deactivate
 *   - rename it and edit its custom context
 *   - attach reference files and show their index status
 *   - author its note sections, or start from a note template
 *   - delete it
 *
 * Pro is enforced by main for every mutating call; this panel only mirrors the
 * gate so a free user sees the upgrade hero instead of a dead screen. The
 * response is shown through failureText so a refusal reads as a sentence.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    X, Plus, Check, Trash2, Upload, Loader2, FileText, Sparkles,
    AlertCircle, Layers, Paperclip, ChevronDown, Pencil,
} from 'lucide-react';
import { failureText } from '../../src/lib/proRefusal.mjs';
import { useResolvedTheme } from '../../src/hooks/useResolvedTheme';

interface ModesSettingsProps {
    onClose: () => void;
    isPremium?: boolean;
    isLoaded?: boolean;
    isTrialActive?: boolean;
    onOpenNativelyAPI?: () => void;
}

type ModeRow = {
    id: string;
    name: string;
    templateType: string;
    customContext: string;
    isActive: boolean;
    createdAt: string;
    referenceFileCount?: number;
};
type RefFile = { id: string; modeId: string; fileName: string; createdAt: string };
type NoteSection = { id: string; modeId: string; title: string; description: string; sortOrder: number };

/** Mirrors MODE_TEMPLATES in electron/services/ModesManager.ts. */
const MODE_TEMPLATES: Array<{ type: string; label: string; description: string }> = [
    { type: 'general', label: 'General', description: 'Universal adaptive copilot for any meeting or conversation.' },
    { type: 'sales', label: 'Sales', description: 'Close deals with strategic discovery and objection handling.' },
    { type: 'recruiting', label: 'Recruiting', description: 'Evaluate candidates with structured interview insights.' },
    { type: 'team-meet', label: 'Team Meet', description: 'Track action items and key decisions from meetings.' },
    { type: 'looking-for-work', label: 'Looking for work', description: 'Answer interview questions with confidence and clarity.' },
    { type: 'technical-interview', label: 'Technical Interview', description: 'Whiteboard-style coding and system design support.' },
    { type: 'lecture', label: 'Lecture', description: 'Capture key concepts and content from lectures.' },
    { type: 'seminar', label: 'Seminar', description: 'Strict file-grounded Q&A: answers come from your reference files.' },
    { type: 'call-center', label: 'Call Center', description: 'Support-call notes: issue, questions, resolution, escalations.' },
];

/** Mirrors NOTE_TEMPLATES in electron/services/meeting/noteTemplates.ts. */
const NOTE_TEMPLATES: Array<{ id: string; name: string; group: string }> = [
    { id: 'one-to-one', name: '1 to 1', group: 'Popular' },
    { id: 'customer-discovery', name: 'Customer: Discovery', group: 'Popular' },
    { id: 'hiring', name: 'Hiring', group: 'Popular' },
    { id: 'stand-up', name: 'Stand-Up', group: 'Popular' },
    { id: 'weekly-team-meeting', name: 'Weekly Team Meeting', group: 'Popular' },
    { id: 'account-management', name: 'Account Management', group: 'Commercial' },
    { id: 'customer-existing', name: 'Customer: Existing', group: 'Commercial' },
    { id: 'pipeline-review', name: 'Pipeline Review', group: 'Commercial' },
    { id: 'advisory', name: 'Advisory', group: 'Leadership' },
    { id: 'board-meeting', name: 'Board Meeting', group: 'Leadership' },
    { id: 'investor-current', name: 'Investor: Current', group: 'Leadership' },
    { id: 'investor-prospective', name: 'Investor: Prospective', group: 'Leadership' },
    { id: 'networking', name: 'Networking', group: 'Leadership' },
    { id: 'customer-onboarding', name: 'Customer Onboarding', group: 'Product' },
    { id: 'product-demo', name: 'Product Demo', group: 'Product' },
    { id: 'requirements-gathering', name: 'Requirements Gathering', group: 'Product' },
    { id: 'troubleshooting', name: 'Troubleshooting', group: 'Product' },
    { id: 'user-interview', name: 'User interview', group: 'Product' },
    { id: 'hiring-advanced', name: 'Hiring (Advanced)', group: 'Recruiting' },
    { id: 'all-hands', name: 'All Hands Meeting', group: 'Team' },
    { id: 'brainstorm', name: 'Brainstorm', group: 'Team' },
    { id: 'project-kick-off', name: 'Project Kick-Off', group: 'Team' },
    { id: 'project-sync', name: 'Project Sync', group: 'Team' },
    { id: 'sprint-planning', name: 'Sprint Planning', group: 'Team' },
    { id: 'catch-up-investor', name: 'Catch-up: investor', group: 'VC' },
    { id: 'catch-up-portfolio', name: 'Catch-up: portfolio company', group: 'VC' },
    { id: 'lp-prospective', name: 'LP: prospective', group: 'VC' },
    { id: 'vc-board-meeting', name: 'VC: Board Meeting', group: 'VC' },
    { id: 'vc-pitch', name: 'VC: Pitch', group: 'VC' },
];

const templateLabel = (type: string): string =>
    MODE_TEMPLATES.find((t) => t.type === type)?.label ?? type;

const api = () => (window as any).electronAPI ?? {};

export const ModesSettings: React.FC<ModesSettingsProps> = ({
    onClose,
    isPremium = false,
    isLoaded = true,
    isTrialActive = false,
    onOpenNativelyAPI,
}) => {
    const theme = useResolvedTheme();
    const hasAccess = isPremium || isTrialActive;

    const [modes, setModes] = useState<ModeRow[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);

    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newTemplate, setNewTemplate] = useState('general');

    const [name, setName] = useState('');
    const [context, setContext] = useState('');
    const [refs, setRefs] = useState<RefFile[]>([]);
    const [refStatus, setRefStatus] = useState<Record<string, string>>({});
    const [sections, setSections] = useState<NoteSection[]>([]);
    const [sectionDraft, setSectionDraft] = useState({ title: '', description: '' });
    const [editingSection, setEditingSection] = useState<string | null>(null);
    const [templateMenu, setTemplateMenu] = useState(false);

    const selected = useMemo(
        () => modes.find((m) => m.id === selectedId) ?? null,
        [modes, selectedId],
    );

    const loadModes = useCallback(async (preferId?: string | null) => {
        const list: ModeRow[] = (await api().modesGetAll?.()) ?? [];
        setModes(Array.isArray(list) ? list : []);
        const active = (await api().modesGetActive?.()) ?? null;
        const next = preferId ?? active?.id ?? selectedId ?? (Array.isArray(list) ? list[0]?.id : null);
        setSelectedId(next ?? null);
        return Array.isArray(list) ? list : [];
    }, [selectedId]);

    const loadDetail = useCallback(async (modeId: string) => {
        const [files, notes, statusRes] = await Promise.all([
            api().modesGetReferenceFiles?.(modeId),
            api().modesGetNoteSections?.(modeId),
            api().modesGetReferenceFileStatus?.(modeId),
        ]);
        setRefs(Array.isArray(files) ? files : []);
        setSections(Array.isArray(notes) ? notes : []);
        const map: Record<string, string> = {};
        for (const s of statusRes?.statuses ?? []) map[s.fileId] = s.status;
        setRefStatus(map);
    }, []);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            try {
                const list = await loadModes();
                if (cancelled) return;
                const first = list.find((m) => m.isActive)?.id ?? list[0]?.id ?? null;
                setSelectedId(first);
            } catch {
                if (!cancelled) setError('Could not load your modes.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Detail follows the selection.
    useEffect(() => {
        if (!selected) { setName(''); setContext(''); setRefs([]); setSections([]); return; }
        setName(selected.name);
        setContext(selected.customContext ?? '');
        void loadDetail(selected.id);
    }, [selected?.id]);

    // Live index status from main while a file is being indexed.
    useEffect(() => {
        const off = api().onModeFileIndexStatus?.((data: { modeId: string; fileId: string; phase: string }) => {
            if (!selected || data.modeId !== selected.id) return;
            setRefStatus((cur) => ({ ...cur, [data.fileId]: data.phase === 'done' ? 'indexed' : 'indexing' }));
        });
        return () => off?.();
    }, [selected?.id]);

    const run = async (label: string, fn: () => Promise<any>, fallback: string) => {
        setBusy(label);
        setError(null);
        try {
            const res = await fn();
            if (res && res.success === false) {
                setError(failureText(res, fallback));
                return null;
            }
            return res;
        } catch (e: any) {
            setError(e?.message ?? fallback);
            return null;
        } finally {
            setBusy(null);
        }
    };

    const refreshAll = async (preferId?: string | null) => {
        const list = await loadModes(preferId);
        const id = preferId ?? list[0]?.id ?? null;
        setSelectedId(id);
        if (id) await loadDetail(id);
    };

    const createMode = async () => {
        const trimmed = newName.trim();
        if (!trimmed) { setError('Give the mode a name first.'); return; }
        const res = await run('create', () => api().modesCreate?.({ name: trimmed, templateType: newTemplate }), 'Could not create that mode.');
        if (!res) return;
        const id = res.mode?.id ?? null;
        setCreating(false);
        setNewName('');
        setNewTemplate('general');
        await refreshAll(id);
    };

    const saveName = async () => {
        if (!selected) return;
        const trimmed = name.trim();
        if (!trimmed || trimmed === selected.name) return;
        const res = await run('name', () => api().modesUpdate?.(selected.id, { name: trimmed }), 'Could not rename that mode.');
        if (res) await loadModes(selected.id);
    };

    const saveContext = async () => {
        if (!selected) return;
        if (context === (selected.customContext ?? '')) return;
        const res = await run('context', () => api().modesUpdate?.(selected.id, { customContext: context }), 'Could not save the context.');
        if (res) {
            setModes((cur) => cur.map((m) => (m.id === selected.id ? { ...m, customContext: context } : m)));
        }
    };

    const activate = async (id: string | null) => {
        const res = await run('activate', () => api().modesSetActive?.(id), 'Could not switch modes.');
        if (res) await loadModes(id);
    };

    const removeMode = async () => {
        if (!selected) return;
        const res = await run('delete', () => api().modesDelete?.(selected.id), 'Could not delete that mode.');
        if (res) {
            setSelectedId(null);
            await refreshAll(null);
        }
    };

    const uploadRef = async () => {
        if (!selected) return;
        const res = await run('upload', () => api().modesUploadReferenceFile?.(selected.id), 'Could not add that file.');
        if (res) { await loadDetail(selected.id); await loadModes(selected.id); }
    };

    const deleteRef = async (id: string) => {
        const res = await run('ref:' + id, () => api().modesDeleteReferenceFile?.(id), 'Could not remove that file.');
        if (res && selected) { await loadDetail(selected.id); await loadModes(selected.id); }
    };

    const addSection = async () => {
        if (!selected) return;
        const title = sectionDraft.title.trim();
        if (!title) return;
        const res = await run('section-add', () => api().modesAddNoteSection?.(selected.id, title, sectionDraft.description.trim()), 'Could not add that section.');
        if (res) {
            setSectionDraft({ title: '', description: '' });
            await loadDetail(selected.id);
        }
    };

    const saveSection = async (id: string, title: string, description: string) => {
        const res = await run('section:' + id, () => api().modesUpdateNoteSection?.(id, { title, description }), 'Could not save that section.');
        if (res) { setEditingSection(null); if (selected) await loadDetail(selected.id); }
    };

    const deleteSection = async (id: string) => {
        const res = await run('section-del:' + id, () => api().modesDeleteNoteSection?.(id), 'Could not remove that section.');
        if (res && selected) await loadDetail(selected.id);
    };

    const clearSections = async () => {
        if (!selected) return;
        const res = await run('clear', () => api().modesRemoveAllNoteSections?.(selected.id), 'Could not clear the sections.');
        if (res) await loadDetail(selected.id);
    };

    const applyTemplate = async (templateId: string) => {
        if (!selected) return;
        setTemplateMenu(false);
        const res = await run('template', () => api().modesApplyNoteTemplate?.(selected.id, templateId), 'Could not apply that template.');
        if (res) await loadDetail(selected.id);
    };

    // â”€â”€ Pro gate: mirrors Profile Intelligence's hero so the two feel one product.
    if (isLoaded && !hasAccess) {
        return (
            <div className="modes-root" data-theme={theme} style={{ display: 'flex', height: '100%', background: 'var(--m-bg)', borderRadius: 16, overflow: 'hidden', fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif', color: 'var(--m-primary)' } as React.CSSProperties}>
                <style>{MODES_CSS}</style>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 40, textAlign: 'center' }}>
                    <div style={{ width: 56, height: 56, borderRadius: 16, display: 'grid', placeItems: 'center', background: 'var(--m-tint)', color: 'var(--m-accent)' }}>
                        <Layers size={26} />
                    </div>
                    <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--m-hero)' }}>Modes are part of Natively Pro</h2>
                    <p style={{ margin: 0, maxWidth: 440, fontSize: 14, lineHeight: 1.6, color: 'var(--m-secondary)' }}>
                        Build a mode per interview, call or class: its own instructions, reference files and note
                        sections. General stays free; every other mode, and creating your own, needs Pro.
                    </p>
                    <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                        <button className="m-btn m-btn-primary" onClick={() => onOpenNativelyAPI?.()}>Unlock Pro</button>
                        <button className="m-btn" onClick={onClose}>Not now</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className="modes-root"
            data-theme={theme}
            style={{ display: 'flex', height: '100%', background: 'var(--m-bg)', borderRadius: 16, overflow: 'hidden', fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif', WebkitFontSmoothing: 'antialiased' as any, color: 'var(--m-primary)' } as React.CSSProperties}
        >
            <style>{MODES_CSS}</style>

            {/* â”€â”€ Sidebar â”€â”€ */}
            <div style={{ width: 232, borderRight: '1px solid var(--m-border)', display: 'flex', flexDirection: 'column', flexShrink: 0, background: 'var(--m-sidebar)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 12px 8px' }}>
                    <button className="m-icon-btn" onClick={onClose} title="Close" aria-label="Close"><X size={15} /></button>
                    <h2 style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--m-hero)' }}>Modes</h2>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '2px 8px 8px' }}>
                    {loading && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', fontSize: 12, color: 'var(--m-secondary)' }}>
                            <Loader2 size={13} className="m-spin" /> Loading modesâ€¦
                        </div>
                    )}
                    {!loading && modes.length === 0 && (
                        <p style={{ padding: '10px 12px', fontSize: 12, color: 'var(--m-secondary)', margin: 0 }}>No modes yet.</p>
                    )}
                    {modes.map((m) => (
                        <button
                            key={m.id}
                            className={`m-nav-item${selectedId === m.id ? ' active' : ''}`}
                            onClick={() => setSelectedId(m.id)}
                            title={m.name}
                        >
                            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'left' }}>{m.name}</span>
                            {m.isActive && <span className="m-active-dot" title="Active" />}
                        </button>
                    ))}
                </div>

                <div style={{ padding: 10, borderTop: '1px solid var(--m-border)' }}>
                    {creating ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <input
                                className="m-input"
                                autoFocus
                                placeholder="Mode name"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') void createMode(); if (e.key === 'Escape') setCreating(false); }}
                            />
                            <select className="m-input" value={newTemplate} onChange={(e) => setNewTemplate(e.target.value)}>
                                {MODE_TEMPLATES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
                            </select>
                            <div style={{ display: 'flex', gap: 6 }}>
                                <button className="m-btn m-btn-primary" style={{ flex: 1 }} disabled={busy === 'create'} onClick={() => void createMode()}>
                                    {busy === 'create' ? 'Creatingâ€¦' : 'Create'}
                                </button>
                                <button className="m-btn" onClick={() => setCreating(false)}>Cancel</button>
                            </div>
                        </div>
                    ) : (
                        <button className="m-btn m-btn-wide" onClick={() => setCreating(true)}>
                            <Plus size={13} /> New mode
                        </button>
                    )}
                </div>
            </div>

            {/* â”€â”€ Detail â”€â”€ */}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <div className="m-scroll" style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 32px' }}>
                    {error && (
                        <div className="m-error" role="alert">
                            <AlertCircle size={14} />
                            <span style={{ flex: 1 }}>{error}</span>
                            <button className="m-icon-btn" onClick={() => setError(null)} aria-label="Dismiss"><X size={13} /></button>
                        </div>
                    )}

                    {!selected ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, height: '100%', color: 'var(--m-secondary)' }}>
                            <Layers size={30} style={{ opacity: 0.5 }} />
                            <p style={{ margin: 0, fontSize: 13 }}>Select a mode, or create one.</p>
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                <input
                                    className="m-title-input"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    onBlur={() => void saveName()}
                                    onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                                    aria-label="Mode name"
                                />
                                <span className="m-chip">{templateLabel(selected.templateType)}</span>
                                <span style={{ flex: 1 }} />
                                {selected.isActive ? (
                                    <button
                                        className="m-btn m-btn-ghost"
                                        disabled={busy === 'activate'}
                                        onClick={() => void activate(null)}
                                        title="Deactivate this mode"
                                    >
                                        <Check size={13} /> Active
                                    </button>
                                ) : (
                                    <button
                                        className="m-btn m-btn-primary"
                                        disabled={busy === 'activate'}
                                        onClick={() => void activate(selected.id)}
                                    >
                                        Set active
                                    </button>
                                )}
                                <button
                                    className="m-icon-btn danger"
                                    title="Delete mode"
                                    aria-label="Delete mode"
                                    disabled={busy === 'delete'}
                                    onClick={() => void removeMode()}
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>

                            {/* Custom context */}
                            <section className="m-card">
                                <header className="m-card-head">
                                    <Pencil size={14} />
                                    <h3>Custom context</h3>
                                    <span style={{ flex: 1 }} />
                                    <button
                                        className="m-btn m-btn-sm"
                                        disabled={context === (selected.customContext ?? '') || busy === 'context'}
                                        onClick={() => void saveContext()}
                                    >
                                        {busy === 'context' ? 'Savingâ€¦' : 'Save'}
                                    </button>
                                </header>
                                <p className="m-hint">
                                    Instructions for this mode: who you are, what matters, and how answers should sound.
                                    Applies to every answer while the mode is active.
                                </p>
                                <textarea
                                    className="m-textarea"
                                    rows={6}
                                    value={context}
                                    onChange={(e) => setContext(e.target.value)}
                                    placeholder="e.g. Senior backend interview. Answer with a tradeoff, then the decision, then a concrete example from my experience."
                                />
                            </section>

                            {/* Reference files */}
                            <section className="m-card">
                                <header className="m-card-head">
                                    <Paperclip size={14} />
                                    <h3>Reference files</h3>
                                    <span style={{ flex: 1 }} />
                                    <button className="m-btn m-btn-sm" disabled={busy === 'upload'} onClick={() => void uploadRef()}>
                                        <Upload size={12} /> {busy === 'upload' ? 'Addingâ€¦' : 'Add file'}
                                    </button>
                                </header>
                                <p className="m-hint">Documents this mode answers from: a job description, product notes, a syllabus.</p>
                                {refs.length === 0 ? (
                                    <p className="m-empty">No files yet.</p>
                                ) : (
                                    <ul className="m-list">
                                        {refs.map((f) => {
                                            const st = refStatus[f.id];
                                            return (
                                                <li key={f.id} className="m-row">
                                                    <FileText size={14} style={{ flexShrink: 0, color: 'var(--m-secondary)' }} />
                                                    <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>{f.fileName}</span>
                                                    <span className={`m-status${st === 'indexed' ? ' ok' : st === 'indexing' ? ' busy' : ''}`}>
                                                        {st === 'indexed' ? 'Indexed' : st === 'indexing' ? 'Indexingâ€¦' : 'Ready'}
                                                    </span>
                                                    <button className="m-icon-btn danger" aria-label={`Remove ${f.fileName}`} onClick={() => void deleteRef(f.id)}>
                                                        <Trash2 size={13} />
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </section>

                            {/* Note sections */}
                            <section className="m-card">
                                <header className="m-card-head">
                                    <Sparkles size={14} />
                                    <h3>Note sections</h3>
                                    <span style={{ flex: 1 }} />
                                    <div style={{ position: 'relative' }}>
                                        <button className="m-btn m-btn-sm" onClick={() => setTemplateMenu((v) => !v)} disabled={busy === 'template'}>
                                            Use a template <ChevronDown size={12} />
                                        </button>
                                        {templateMenu && (
                                            <div className="m-menu" role="menu">
                                                {NOTE_TEMPLATES.map((t) => (
                                                    <button key={t.id} className="m-menu-item" onClick={() => void applyTemplate(t.id)}>
                                                        <span>{t.name}</span>
                                                        <span className="m-menu-group">{t.group}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <button className="m-btn m-btn-sm" disabled={busy === 'clear'} onClick={() => void clearSections()}>
                                        Clear
                                    </button>
                                </header>
                                <p className="m-hint">The sections meeting notes are written into in this mode. Clear removes every section from this mode.</p>

                                {sections.length === 0 ? (
                                    <p className="m-empty">No sections yet.</p>
                                ) : (
                                    <ul className="m-list">
                                        {sections.map((s) => (
                                            <li key={s.id} className="m-row m-row-col">
                                                {editingSection === s.id ? (
                                                    <SectionEditor
                                                        section={s}
                                                        busy={busy === 'section:' + s.id}
                                                        onCancel={() => setEditingSection(null)}
                                                        onSave={(title, description) => void saveSection(s.id, title, description)}
                                                    />
                                                ) : (
                                                    <>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                                                            <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{s.title}</span>
                                                            <button className="m-icon-btn" aria-label={`Edit ${s.title}`} onClick={() => setEditingSection(s.id)}><Pencil size={12} /></button>
                                                            <button className="m-icon-btn danger" aria-label={`Delete ${s.title}`} onClick={() => void deleteSection(s.id)}><Trash2 size={12} /></button>
                                                        </div>
                                                        {s.description && <p className="m-section-desc">{s.description}</p>}
                                                    </>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                <div className="m-add-section">
                                    <input className="m-input" placeholder="Section title" value={sectionDraft.title} onChange={(e) => setSectionDraft((d) => ({ ...d, title: e.target.value }))} />
                                    <input className="m-input" placeholder="What goes in it (optional)" value={sectionDraft.description} onChange={(e) => setSectionDraft((d) => ({ ...d, description: e.target.value }))} />
                                    <button className="m-btn m-btn-primary" disabled={!sectionDraft.title.trim() || busy === 'section-add'} onClick={() => void addSection()}>
                                        <Plus size={12} /> Add
                                    </button>
                                </div>
                            </section>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const SectionEditor: React.FC<{
    section: NoteSection;
    busy: boolean;
    onCancel: () => void;
    onSave: (title: string, description: string) => void;
}> = ({ section, busy, onCancel, onSave }) => {
    const [title, setTitle] = useState(section.title);
    const [description, setDescription] = useState(section.description);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
            <input className="m-input" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Section title" autoFocus />
            <textarea className="m-textarea" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} aria-label="Section description" />
            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                <button className="m-btn m-btn-sm" onClick={onCancel}>Cancel</button>
                <button className="m-btn m-btn-sm m-btn-primary" disabled={busy || !title.trim()} onClick={() => onSave(title.trim(), description.trim())}>
                    {busy ? 'Savingâ€¦' : 'Save'}
                </button>
            </div>
        </div>
    );
};

export default ModesSettings;

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Styles. Scoped under .modes-root and themed from data-theme, so the panel
   carries its own light/dark palette the way its sibling panel does, without
   depending on variables that only exist while that sibling is mounted.
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const MODES_CSS = `
.modes-root {
  --m-bg: #101012;
  --m-sidebar: #141416;
  --m-card: rgba(255,255,255,0.028);
  --m-border: rgba(255,255,255,0.09);
  --m-primary: #ededf0;
  --m-hero: #ffffff;
  --m-secondary: #9a9aa4;
  --m-accent: #8f9dff;
  --m-accent-ink: #0b0b0d;
  --m-tint: rgba(143,157,255,0.14);
  --m-danger: #ff6b6b;
  --m-input: rgba(255,255,255,0.05);
  --m-input-border: rgba(255,255,255,0.12);
  --m-hover: rgba(255,255,255,0.06);
  --m-menu: #1b1b1f;
  --m-shadow: 0 18px 44px rgba(0,0,0,0.5);
}
.modes-root[data-theme='light'] {
  --m-bg: #ffffff;
  --m-sidebar: #fbfbfc;
  --m-card: rgba(0,0,0,0.018);
  --m-border: rgba(0,0,0,0.09);
  --m-primary: #1b1b1f;
  --m-hero: #101014;
  --m-secondary: #6e6e78;
  --m-accent: #5b63d3;
  --m-accent-ink: #ffffff;
  --m-tint: rgba(91,99,211,0.10);
  --m-danger: #c62828;
  --m-input: rgba(0,0,0,0.03);
  --m-input-border: rgba(0,0,0,0.12);
  --m-hover: rgba(0,0,0,0.045);
  --m-menu: #ffffff;
  --m-shadow: 0 18px 44px rgba(16,24,40,0.16);
}
.modes-root * { box-sizing: border-box; }
.modes-root .m-scroll::-webkit-scrollbar { width: 10px; }
.modes-root .m-scroll::-webkit-scrollbar-thumb { background: var(--m-border); border-radius: 999px; border: 3px solid transparent; background-clip: content-box; }
.modes-root .m-nav-item {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 8px 10px; margin: 1px 0; border: 0; border-radius: 8px;
  background: transparent; color: var(--m-primary); font-size: 13px; font-weight: 500;
  cursor: pointer; font-family: inherit; transition: background 120ms ease;
}
.modes-root .m-nav-item:hover { background: var(--m-hover); }
.modes-root .m-nav-item.active { background: var(--m-tint); color: var(--m-hero); font-weight: 600; }
.modes-root .m-active-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--m-accent); flex-shrink: 0; }
.modes-root .m-icon-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; border-radius: 7px; border: 1px solid transparent;
  background: transparent; color: var(--m-secondary); cursor: pointer; flex-shrink: 0;
  transition: background 120ms ease, color 120ms ease;
}
.modes-root .m-icon-btn:hover { background: var(--m-hover); color: var(--m-primary); }
.modes-root .m-icon-btn.danger:hover { color: var(--m-danger); background: color-mix(in srgb, var(--m-danger) 12%, transparent); }
.modes-root .m-icon-btn:disabled { opacity: 0.4; cursor: default; }
.modes-root .m-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  padding: 7px 11px; border-radius: 8px; border: 1px solid var(--m-input-border);
  background: var(--m-input); color: var(--m-primary); font-size: 12px; font-weight: 600;
  cursor: pointer; font-family: inherit; white-space: nowrap;
  transition: background 120ms ease, opacity 120ms ease;
}
.modes-root .m-btn:hover { background: var(--m-hover); }
.modes-root .m-btn:disabled { opacity: 0.5; cursor: default; }
.modes-root .m-btn-wide { width: 100%; }
.modes-root .m-btn-sm { padding: 5px 9px; font-size: 11.5px; }
.modes-root .m-btn-primary { background: var(--m-accent); border-color: transparent; color: var(--m-accent-ink); }
.modes-root .m-btn-primary:hover { background: var(--m-accent); filter: brightness(1.06); }
.modes-root .m-btn-ghost { background: transparent; color: var(--m-accent); border-color: color-mix(in srgb, var(--m-accent) 35%, transparent); }
.modes-root .m-input, .modes-root .m-textarea {
  width: 100%; padding: 7px 10px; border-radius: 8px;
  border: 1px solid var(--m-input-border); background: var(--m-input);
  color: var(--m-primary); font-size: 12.5px; font-family: inherit; outline: none;
  transition: border-color 120ms ease, background 120ms ease;
}
.modes-root .m-textarea { resize: vertical; line-height: 1.55; }
.modes-root .m-input:focus, .modes-root .m-textarea:focus {
  border-color: color-mix(in srgb, var(--m-accent) 55%, transparent);
}
.modes-root .m-title-input {
  font-size: 20px; font-weight: 700; letter-spacing: -0.015em; color: var(--m-hero);
  background: transparent; border: 1px solid transparent; border-radius: 8px;
  padding: 4px 8px; margin-left: -8px; font-family: inherit; outline: none; min-width: 80px;
}
.modes-root .m-title-input:hover { background: var(--m-hover); }
.modes-root .m-title-input:focus { border-color: var(--m-input-border); background: var(--m-input); }
.modes-root .m-chip {
  font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 999px;
  background: var(--m-tint); color: var(--m-accent); white-space: nowrap;
}
.modes-root .m-card {
  margin-top: 16px; padding: 14px 16px 16px; border-radius: 12px;
  border: 1px solid var(--m-border); background: var(--m-card);
}
.modes-root .m-card-head { display: flex; align-items: center; gap: 8px; color: var(--m-hero); }
.modes-root .m-card-head h3 { margin: 0; font-size: 13px; font-weight: 650; letter-spacing: 0.01em; }
.modes-root .m-hint { margin: 6px 0 10px; font-size: 12px; line-height: 1.5; color: var(--m-secondary); }
.modes-root .m-empty { margin: 4px 0 0; font-size: 12px; color: var(--m-secondary); }
.modes-root .m-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.modes-root .m-row {
  display: flex; align-items: center; gap: 8px; padding: 8px 10px;
  border: 1px solid var(--m-border); border-radius: 9px; background: transparent;
}
.modes-root .m-row-col { flex-direction: column; align-items: stretch; }
.modes-root .m-section-desc { margin: 4px 0 0; font-size: 12px; line-height: 1.5; color: var(--m-secondary); }
.modes-root .m-status { font-size: 10.5px; font-weight: 600; color: var(--m-secondary); white-space: nowrap; }
.modes-root .m-status.ok { color: var(--m-accent); }
.modes-root .m-status.busy { color: var(--m-secondary); }
.modes-root .m-add-section { display: flex; gap: 6px; margin-top: 10px; align-items: center; flex-wrap: wrap; }
.modes-root .m-add-section .m-input { flex: 1; min-width: 120px; }
.modes-root .m-error {
  display: flex; align-items: center; gap: 8px; margin-bottom: 12px;
  padding: 8px 10px; border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--m-danger) 40%, transparent);
  background: color-mix(in srgb, var(--m-danger) 10%, transparent);
  color: var(--m-danger); font-size: 12px;
}
.modes-root .m-menu {
  position: absolute; right: 0; top: calc(100% + 6px); z-index: 30;
  width: 250px; max-height: 320px; overflow-y: auto;
  border-radius: 10px; border: 1px solid var(--m-border);
  background: var(--m-menu); box-shadow: var(--m-shadow); padding: 5px;
}
.modes-root .m-menu-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  width: 100%; padding: 7px 9px; border: 0; border-radius: 7px;
  background: transparent; color: var(--m-primary); font-size: 12.5px;
  cursor: pointer; font-family: inherit; text-align: left;
}
.modes-root .m-menu-item:hover { background: var(--m-hover); }
.modes-root .m-menu-group { font-size: 10.5px; color: var(--m-secondary); }
@keyframes m-spin { to { transform: rotate(360deg); } }
.modes-root .m-spin { animation: m-spin 900ms linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .modes-root .m-spin { animation: none; }
}
`;

