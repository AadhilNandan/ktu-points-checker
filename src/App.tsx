import { useEffect, useRef, useState } from 'react';
import { BookOpen, ListChecks, ScanLine, ShieldCheck, Trash2, X } from 'lucide-react';
import { CheckView } from './components/CheckView';
import { PointsView } from './components/PointsView';
import { RulesView } from './components/RulesView';
import { PrivacyView } from './components/PrivacyView';
import { SupportNote } from './components/SupportNote';
import { AUTHOR } from './config';
import { RuleEditor, type Draft } from './components/RuleEditor';
import { computeTotals, loadEntries, loadSettings, newId, saveEntries, saveSettings, type Entry, type Settings } from './lib/tracker';

type Tab = 'check' | 'points' | 'rules' | 'privacy';

const TABS: { id: Tab; label: string; icon: typeof ScanLine }[] = [
  { id: 'check', label: 'Check', icon: ScanLine },
  { id: 'points', label: 'My points', icon: ListChecks },
  { id: 'rules', label: 'Handbook', icon: BookOpen },
  { id: 'privacy', label: 'Privacy', icon: ShieldCheck },
];

function initialTab(): Tab {
  const h = location.hash.replace('#', '') as Tab;
  return TABS.some((t) => t.id === h) ? h : 'check';
}

function Wordmark() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" className="shrink-0 -rotate-6 text-stamp">
      <circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M11 16.5l3.4 3.4L21.5 12.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function App() {
  const [tab, setTabState] = useState<Tab>(initialTab);
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [editDraft, setEditDraft] = useState<Draft | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  // The last removed activity, kept for a few seconds so it can be put back.
  const [removed, setRemoved] = useState<{ entry: Entry; index: number } | null>(null);

  useEffect(() => saveEntries(entries), [entries]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => {
    const onHash = () => setTabState(initialTab());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    if (!editing) return;
    dialogRef.current?.querySelector<HTMLElement>('select, input, button')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setEditing(null);
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [editing]);
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(null), 7000);
    return () => clearTimeout(t);
  }, [removed]);

  const setTab = (t: Tab) => {
    history.replaceState(null, '', `#${t}`);
    setTabState(t);
    window.scrollTo({ top: 0 });
  };

  const counted = computeTotals(entries, settings).counted;

  const add = (d: Draft): string => {
    const id = newId();
    setEntries((prev) => [...prev, { id, ruleId: d.ruleId, selection: d.selection, title: d.title.trim(), date: d.date, addedAt: Date.now() }]);
    return id;
  };
  const update = (id: string, d: Draft) =>
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ruleId: d.ruleId, selection: d.selection, title: d.title.trim(), date: d.date } : e)));
  const remove = (id: string) => {
    const index = entries.findIndex((e) => e.id === id);
    if (index < 0) return;
    setRemoved({ entry: entries[index], index });
    setEntries((p) => p.filter((e) => e.id !== id));
    setEditing(null);
  };
  const undoRemove = () => {
    if (!removed) return;
    setEntries((p) => { const next = [...p]; next.splice(Math.min(removed.index, next.length), 0, removed.entry); return next; });
    setRemoved(null);
  };

  const startEdit = (e: Entry) => {
    setEditing(e);
    setEditDraft({ ruleId: e.ruleId, selection: e.selection, title: e.title, date: e.date });
  };
  const saveEdit = () => {
    if (!editing || !editDraft) return;
    setEntries((prev) => prev.map((e) => (e.id === editing.id ? { ...e, ...editDraft, title: editDraft.title.trim() } : e)));
    setEditing(null);
  };

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-paper-raised focus:px-3 focus:py-2">Skip to content</a>

      <header className="no-print border-b border-paper-rule bg-paper">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <button type="button" onClick={() => setTab('check')} className="-ml-1 flex min-h-[44px] items-center gap-2.5 px-1 text-left">
            <Wordmark />
            <span className="display text-lg leading-none">KTU Points Checker</span>
          </button>
          {/* Desktop: text tabs. Phones use the bottom bar. */}
          <nav className="ml-auto hidden h-full gap-1 sm:flex" aria-label="Main">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`relative flex h-full items-center gap-2 px-3 text-sm font-semibold transition-colors ${tab === id ? 'text-ink' : 'text-ink-faint hover:text-ink'}`}
              >
                {label}
                {id === 'points' && entries.length > 0 && <span className="numeral text-stamp">{counted}</span>}
                {tab === id && <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-sm bg-stamp" aria-hidden="true" />}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
        {tab === 'check' && <CheckView programmeStart={settings.programmeStart} entries={entries} onAdd={add} onUpdate={update} onGoPoints={() => setTab('points')} />}
        {tab === 'points' && (
          <PointsView
            entries={entries}
            settings={settings}
            onSettings={setSettings}
            onRemove={remove}
            onEdit={startEdit}
            onReplaceAll={setEntries}
            onGoCheck={() => setTab('check')}
          />
        )}
        {tab === 'rules' && <RulesView />}
        {tab === 'privacy' && <PrivacyView />}
      </main>

      <SupportNote />

      <footer className="no-print mx-auto max-w-6xl px-5 pb-10 text-sm text-ink-faint">
        <p>Not an official KTU tool. Based on the KTU Activity Points Handbook, 2024 Scheme. Your Senior Faculty Advisor has the final say.</p>
        <p className="mt-2">
          Made by <a href={AUTHOR.githubUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-soft underline underline-offset-2 hover:text-ink">{AUTHOR.name}</a>.
          {' '}The code is open on <a href={AUTHOR.repoUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-soft underline underline-offset-2 hover:text-ink">GitHub</a>.
        </p>
      </footer>

      {/* Phone navigation: within thumb reach. */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-paper-rule bg-paper-raised/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden" aria-label="Main">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={tab === id ? 'page' : undefined}
            className={`relative flex h-16 flex-col items-center justify-center gap-1 whitespace-nowrap text-xs font-semibold ${tab === id ? 'text-stamp' : 'text-ink-faint'}`}
          >
            {tab === id && <span className="absolute inset-x-6 top-0 h-[3px] rounded-b-sm bg-stamp" aria-hidden="true" />}
            <span className="relative">
              <Icon size={21} strokeWidth={tab === id ? 2.4 : 2} />
              {id === 'points' && entries.length > 0 && (
                <span className="numeral absolute -right-4 -top-1.5 min-w-[1.4rem] rounded-full bg-stamp px-1 text-center text-[0.75rem] leading-[1.15rem] text-white">
                  {counted}<span className="sr-only"> points</span>
                </span>
              )}
            </span>
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {removed && (
        <div className="no-print fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 sm:bottom-6" role="status" aria-live="polite">
          <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg bg-ink py-2 pl-4 pr-2 text-sm text-white shadow-lg">
            <span className="min-w-0 truncate">Removed “{removed.entry.title || 'activity'}”</span>
            <button type="button" className="btn min-h-[40px] shrink-0 px-3 text-[#C7CCF7] hover:bg-white/10" onClick={undoRemove}>Undo</button>
          </div>
        </div>
      )}

      {editing && editDraft && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/40 sm:items-center sm:p-4" onClick={() => setEditing(null)}>
          <div ref={dialogRef} className="max-h-[92vh] w-full max-w-2xl overflow-auto overscroll-contain rounded-t-lg bg-paper-raised p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-lg sm:p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="edit-title">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="edit-title" className="display text-xl">Edit activity</h2>
              <button type="button" className="btn-quiet px-2.5" onClick={() => setEditing(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <RuleEditor draft={editDraft} onChange={setEditDraft} />
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn-primary" onClick={saveEdit} disabled={!editDraft.ruleId}>Save changes</button>
              <button type="button" className="btn-line" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" className="btn-quiet ml-auto text-[#A3243B] hover:bg-[#FBEFF0] hover:text-[#A3243B]" onClick={() => remove(editing.id)}>
                <Trash2 size={16} /> Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
