import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AlertTriangle, Camera, Check, ChevronDown, FileText, Info, Loader2, PenLine, RotateCcw, ShieldCheck, Upload } from 'lucide-react';
import { GROUP_INFO, RULE_BY_ID, type GroupId } from '../data/rules';
import { analyze, pointsFor, type Analysis, type Candidate } from '../lib/analyze';
import type { ReadProgress, ReadResult } from '../lib/reader';
import type { Entry } from '../lib/tracker';
import { RuleEditor, type Draft } from './RuleEditor';
import { GroupTag, Note, Stamp, capSummary, groupStyle, ruleRef } from './ui';

type State =
  | { kind: 'idle' }
  | { kind: 'reading'; name: string; progress: ReadProgress }
  | { kind: 'result'; name: string; read: ReadResult | null; analysis: Analysis | null }
  | { kind: 'error'; message: string };

function toInputDate(d?: Date): string {
  if (!d) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** A file name is only a usable title when a person typed it, not a camera. */
function titleFromFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (/^(img|image|pxl|dsc|scan|photo|whatsapp|screenshot|document|doc|file)\b/i.test(base) || /\d{5,}/.test(base)) return '';
  return base;
}

function draftFrom(c: Candidate | undefined, a: Analysis | null, fileName: string): Draft {
  const dates = a?.detected.dates ?? [];
  return {
    ruleId: c?.rule.id ?? '',
    selection: c ? { ...c.selection } : {},
    title: a?.detected.title ?? titleFromFileName(fileName),
    date: toInputDate(dates[dates.length - 1]),
  };
}

const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const GROUP_EXAMPLES: Record<GroupId, string> = {
  1: 'Arts and sports fests, NSS and NCC, blood donation, first aid, swimming, college union and clubs.',
  2: 'Tech fests, paper and poster presentations, IEEE and other societies, leadership roles, internships, IELTS and GATE.',
  3: 'Industrial visits, long internships, YIP and STRIDE, startups, patents, journal papers, hackathon wins, approved courses.',
};

function confidenceOf(c: Candidate): { label: string; cls: string } {
  if (c.confidence === 'high' && !c.warnings.length) return { label: 'Strong match', cls: 'text-ok' };
  if (c.confidence === 'low') return { label: 'Weak match, please check', cls: 'text-ink-faint' };
  return { label: c.warnings.length ? 'Likely match, read the notes below' : 'Likely match', cls: 'text-warn' };
}

export function CheckView({
  programmeStart,
  entries,
  onAdd,
  onUpdate,
  onGoPoints,
}: {
  programmeStart: string;
  entries: Entry[];
  onAdd: (d: Draft) => string;
  onUpdate: (id: string, d: Draft) => void;
  onGoPoints: () => void;
}) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [draft, setDraft] = useState<Draft>({ ruleId: '', selection: {}, title: '', date: '' });
  // The entry this certificate was saved as, and whether the form changed since.
  const [savedId, setSavedId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [slow, setSlow] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const run = useRef(0);

  useEffect(() => {
    if (state.kind !== 'reading') { setSlow(false); return; }
    const t = setTimeout(() => setSlow(true), 25000);
    return () => clearTimeout(t);
  }, [state.kind]);

  const handleFile = useCallback(async (file: File) => {
    const mine = ++run.current;
    setSavedId(null);
    setDirty(false);
    setState({ kind: 'reading', name: file.name, progress: { stage: 'Starting', progress: 0 } });
    try {
      // The PDF and OCR readers are large, so load them only when first needed.
      const { readCertificate } = await import('../lib/reader');
      const read = await readCertificate(file, (progress) => {
        if (run.current === mine) setState({ kind: 'reading', name: file.name, progress });
      });
      if (run.current !== mine) return;
      const analysis = analyze(read.text, { programmeStart: programmeStart ? new Date(programmeStart) : null });
      setDraft(draftFrom(analysis.candidates[0], analysis, file.name));
      setState({ kind: 'result', name: file.name, read, analysis });
      window.scrollTo({ top: 0 });
    } catch (e) {
      if (run.current !== mine) return;
      console.error(e);
      setState({ kind: 'error', message: e instanceof Error ? e.message : 'This file could not be read. Try a PDF or a clearer photo.' });
    }
  }, [programmeStart]);

  const clearInputs = () => {
    if (inputRef.current) inputRef.current.value = '';
    if (cameraRef.current) cameraRef.current.value = '';
  };

  const cancel = async () => {
    run.current++;
    setState({ kind: 'idle' });
    clearInputs();
    const { cancelReading } = await import('../lib/reader');
    cancelReading();
  };

  const manual = () => {
    setSavedId(null);
    setDirty(false);
    setDraft({ ruleId: '', selection: {}, title: '', date: '' });
    setState({ kind: 'result', name: 'Added by hand', read: null, analysis: null });
  };

  const reset = () => {
    setState({ kind: 'idle' });
    setSavedId(null);
    setDirty(false);
    clearInputs();
  };

  const edit = (d: Draft) => { setDraft(d); setDirty(true); };

  // ── Start ──
  if (state.kind === 'idle' || state.kind === 'error') {
    const pick = (e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) handleFile(f); };
    return (
      <div>
        <div className="grid items-stretch gap-7 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-14">
          <div className="flex flex-col justify-center">
            <h1 className="display text-[2.5rem] leading-[1] sm:text-5xl lg:text-[4.5rem] lg:leading-[0.95]">
              What is this certificate worth?
            </h1>
            <p className="mt-4 max-w-[34rem] text-ink-soft sm:mt-5 sm:text-lg">
              Add a certificate and see its KTU activity points, the handbook section it falls under, and why.
              Checked against the 2024 scheme for B.Tech, B.Des, BBA and BCA.
            </p>
            <p className="mt-4 flex items-start gap-2 text-sm text-ink-soft sm:mt-6">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-stamp" />
              <span>Read on your phone or laptop. Your certificate is never uploaded.</span>
            </p>
          </div>

          <div>
            <label
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) handleFile(f);
              }}
              className={`group flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors sm:min-h-[260px] sm:gap-4 sm:py-10 lg:min-h-[340px] ${dragging ? 'border-stamp bg-stamp-soft' : 'border-paper-edge bg-paper-raised hover:border-stamp'}`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-stamp text-white transition-transform group-hover:-translate-y-0.5">
                <Upload size={24} />
              </span>
              <span className="display text-2xl">Choose a certificate</span>
              <span className="text-sm text-ink-soft">
                <span className="hidden sm:inline">or drop it here. </span>PDF, JPG, PNG or a photo.
              </span>
              <input ref={inputRef} type="file" accept="application/pdf,image/*" className="sr-only" onChange={pick} />
            </label>
            {/* Phones: straight to the camera. */}
            <label className="btn-line mt-3 w-full cursor-pointer sm:hidden">
              <Camera size={18} /> Take a photo of it
              <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} />
            </label>
            {state.kind === 'error' && (
              <div className="mt-3"><Note tone="warn" icon={<AlertTriangle size={16} />}>{state.message}</Note></div>
            )}
            <button type="button" onClick={manual} className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ink-soft underline-offset-4 hover:text-ink hover:underline">
              <PenLine size={16} /> No certificate? Add an activity by hand
            </button>
          </div>
        </div>

        <section className="mt-12 sm:mt-20" aria-labelledby="groups-h">
          <h2 id="groups-h" className="display text-2xl">You need 40 points from each group</h2>
          <p className="mt-1 text-ink-soft">120 in total. Lateral entry students need 30 per group, PwD students 20.</p>
          <div className="mt-5 grid gap-px overflow-hidden rounded-lg border border-paper-rule bg-paper-rule sm:grid-cols-3">
            {([1, 2, 3] as GroupId[]).map((g) => (
              <div key={g} className="bg-paper-raised">
                <div className={`${groupStyle(g).band} px-5 py-2.5`}>
                  <h3 className={`display text-lg ${groupStyle(g).text}`}>{GROUP_INFO[g].name}</h3>
                </div>
                <div className="px-5 py-4 text-sm">
                  <p className="font-semibold text-ink">{GROUP_INFO[g].summary}</p>
                  <p className="mt-1.5 text-ink-soft">For example: {GROUP_EXAMPLES[g].charAt(0).toLowerCase() + GROUP_EXAMPLES[g].slice(1)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ── Reading ──
  if (state.kind === 'reading') {
    const pct = Math.round(state.progress.progress * 100);
    return (
      <div className="mx-auto max-w-md py-10" role="status" aria-live="polite">
        <Loader2 className="animate-spin text-stamp" size={30} />
        <p className="display mt-5 text-2xl">{state.progress.stage}…</p>
        <p className="mt-1 truncate text-sm text-ink-faint">{state.name}</p>
        <div className="mt-6 h-2.5 overflow-hidden rounded-sm bg-paper-sunk">
          <div className="h-full bg-stamp transition-[width]" style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
        <p className="mt-5 text-sm text-ink-soft">
          {slow
            ? 'Still reading. Photos take longest on older phones, and the first one also loads the text reader. You can wait, or cancel and try a PDF or a sharper photo.'
            : 'This happens in your browser. The file stays on this device.'}
        </p>
        <button type="button" className="btn-line mt-5" onClick={cancel}>Cancel</button>
      </div>
    );
  }

  // ── Result ──
  const { analysis, read } = state;
  const rule = RULE_BY_ID[draft.ruleId];
  const matched = analysis?.candidates.find((c) => c.rule.id === draft.ruleId);
  const alternatives = analysis?.candidates.filter((c) => c.rule.id !== draft.ruleId) ?? [];
  const nothingFound = analysis && analysis.candidates.length === 0;
  const pts = rule ? pointsFor(rule, draft.selection) : null;
  const conf = matched ? confidenceOf(matched) : null;

  // One list of things to know: our warnings first, then the handbook's notes
  // that don't repeat them.
  const warnings = matched?.warnings ?? [];
  const notes = (rule?.notes ?? []).filter((n) => !(/approved/i.test(n) && warnings.some((w) => /approved/i.test(w))));

  const duplicate = rule && entries.find((e) =>
    e.id !== savedId && e.ruleId === draft.ruleId &&
    ((draft.title.trim() && sameText(e.title, draft.title)) || (draft.date && e.date === draft.date)));

  const save = () => {
    if (savedId) onUpdate(savedId, draft);
    else setSavedId(onAdd(draft));
    setDirty(false);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12">
      {/* The verdict comes first for screen readers and on phones. */}
      <div className="min-w-0">
        <button type="button" onClick={reset} className="btn-quiet no-print -ml-3 mb-3 px-3 sm:mb-4">
          <RotateCcw size={16} /> Check another certificate
        </button>
        {nothingFound && (
          <div className="mb-6">
            <Note tone="warn" icon={<AlertTriangle size={16} />}>
              This certificate didn't match a handbook category. If it's a photo, try a sharper one, or choose the category below.
            </Note>
          </div>
        )}

        {rule && (
          <section aria-labelledby="verdict-h">
            <div className="flex items-start justify-between gap-4 sm:gap-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <GroupTag group={rule.group} />
                  <span className="text-sm text-ink-faint">{ruleRef(rule)}</span>
                </div>
                <h1 id="verdict-h" className="display mt-3 text-2xl sm:text-4xl">{rule.title}</h1>
                <p className="mt-2 text-sm text-ink-soft">{rule.head}</p>
                {conf && <p className={`mt-3 text-sm font-semibold ${conf.cls}`}>{conf.label}</p>}
              </div>
              <Stamp key={`${rule.id}-${pts}`} points={pts} section={rule.sr} group={rule.group} className="-mr-1 mt-1 w-[108px] sm:mr-0 sm:mt-0 sm:w-[164px]" />
            </div>

            {rule.detail && <p className="mt-5 max-w-prose text-ink-soft">{rule.detail}</p>}

            <div className="mt-7">
              <h2 className="text-base font-bold">Why this section</h2>
              {matched ? (
                <ul className="mt-2 space-y-2">
                  {matched.reasons.map((r, i) => (
                    <li key={i} className="flex gap-2.5 text-[0.9375rem]"><Check size={18} className="mt-0.5 shrink-0 text-ok" /><span className="min-w-0 break-words">{r}</span></li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-ink-soft">You chose this section yourself.</p>
              )}
              {(warnings.length || notes.length) ? (
                <div className="mt-4 space-y-2">
                  {warnings.length > 0 && (
                    <Note tone="warn" icon={<AlertTriangle size={15} />}>
                      {warnings.length === 1 ? warnings[0] : <ul className="list-disc space-y-1 pl-4">{warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>}
                    </Note>
                  )}
                  {notes.length > 0 && (
                    <Note tone="info" icon={<Info size={15} />}>
                      {notes.length === 1 ? notes[0] : <ul className="list-disc space-y-1 pl-4">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
                    </Note>
                  )}
                </div>
              ) : null}
            </div>

            <dl className="mt-7 grid gap-x-8 gap-y-4 border-y border-paper-rule py-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-bold">Proof KTU accepts</dt>
                <dd className="mt-1 text-ink-soft">{rule.evidence}</dd>
              </div>
              <div>
                <dt className="font-bold">Limit</dt>
                <dd className="mt-1 text-ink-soft">{capSummary(rule)} No more than 40 points count from each group.</dd>
              </div>
            </dl>
          </section>
        )}

        <section className="mt-8" aria-labelledby="details-h">
          <h2 id="details-h" className="display text-2xl">{rule ? 'Check the details' : 'Choose the activity'}</h2>
          <p className="mb-5 mt-1 text-sm text-ink-soft">
            {read ? 'Read from the certificate. Fix anything that looks wrong; the points update as you go.' : 'Pick the handbook section and fill in the details. The points update as you go.'}
          </p>
          <RuleEditor draft={draft} onChange={edit} />
        </section>

        {/* Always within reach: the points and the one thing to do with them. */}
        <div className="no-print sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 mt-6 sm:bottom-4">
          {duplicate && (
            <div className="mb-2"><Note tone="warn" icon={<AlertTriangle size={15} />}>“{duplicate.title || rule?.title}” is already in My points under this section. Adding it again would count it twice.</Note></div>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-paper-rule bg-paper-raised px-4 py-3 shadow-[0_6px_24px_-12px_rgba(22,33,58,0.35)]">
            <p className="mr-auto min-w-0 leading-tight">
              <span className="numeral text-3xl text-stamp">{pts ?? '–'}</span>
              <span className="ml-1.5 text-sm font-semibold text-ink-soft">{pts === 1 ? 'point' : 'points'}</span>
            </p>
            {savedId && !dirty ? (
              <>
                <span className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-ok"><Check size={18} /> Added</span>
                <button type="button" className="btn-line" onClick={onGoPoints}>See my points</button>
                <button type="button" className="btn-quiet" onClick={reset}>Check another</button>
              </>
            ) : (
              <>
                <button type="button" className="btn-quiet hidden sm:inline-flex" onClick={reset}>Check another</button>
                <button type="button" className="btn-primary" disabled={!rule} onClick={save}>
                  {savedId ? 'Update this entry' : 'Add to My points'}
                </button>
              </>
            )}
          </div>
        </div>

        {alternatives.length > 0 && (
          <section className="mt-10" aria-labelledby="alts-h">
            <h2 id="alts-h" className="text-base font-bold">It could also be</h2>
            <ul className="mt-2 divide-y divide-paper-rule border-y border-paper-rule">
              {alternatives.map((c) => (
                <li key={c.rule.id}>
                  <button
                    type="button"
                    onClick={() => { edit({ ...draft, ruleId: c.rule.id, selection: { ...c.selection } }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2 text-left hover:bg-paper-sunk"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <GroupTag group={c.rule.group} />
                      <span className="min-w-0"><span className="text-ink-faint">{c.rule.sr}</span> {c.rule.title}</span>
                    </span>
                    <span className="numeral shrink-0 text-lg">{c.points ?? '?'}<span className="ml-1 text-xs font-semibold text-ink-faint">pts</span></span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* The certificate */}
      <aside className="space-y-3 lg:sticky lg:top-6 lg:order-first lg:self-start">
        <div className="overflow-hidden rounded-lg border border-paper-rule bg-paper-raised">
          {read?.previewUrl ? (
            <img src={read.previewUrl} alt="Your certificate" className="max-h-[440px] w-full bg-paper-sunk object-contain" />
          ) : (
            <div className="flex h-32 items-center justify-center bg-paper-sunk text-ink-faint"><PenLine size={26} /></div>
          )}
          <div className="flex items-center gap-2 border-t border-paper-rule px-4 py-3 text-sm text-ink-soft">
            <FileText size={16} className="shrink-0" /><span className="truncate">{state.name}</span>
          </div>
        </div>
        {read && (
          <details className="group rounded-lg border border-paper-rule bg-paper-raised text-sm">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 px-4 font-semibold text-ink-soft">
              <span>
                Text read from the certificate
                <span className="font-normal text-ink-faint">
                  {' '}({read.method === 'pdf-text' ? 'from the PDF' : 'by OCR'}{read.rotated ? `, page turned ${read.rotated}°` : ''}, {(read.ms / 1000).toFixed(1)}s)
                </span>
              </span>
              <ChevronDown size={16} className="shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap border-t border-paper-rule px-4 py-3 font-sans text-sm text-ink-soft">{read.text.trim() || '(no text found)'}</pre>
          </details>
        )}
      </aside>
    </div>
  );
}
