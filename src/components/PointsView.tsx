import { useRef } from 'react';
import { AlertTriangle, Download, Pencil, Printer, Trash2, Upload, PartyPopper } from 'lucide-react';
import { GROUP_INFO, LEVELS, RULE_BY_ID, TARGETS, type GroupId, type StudentType } from '../data/rules';
import { computeTotals, type Entry, type Settings } from '../lib/tracker';
import { GroupTag, Meter, Note, groupStyle } from './ui';

function selectionLabel(e: Entry): string {
  const r = RULE_BY_ID[e.ruleId];
  if (!r) return '';
  const s = r.scoring;
  if (s.kind === 'levels') return `${LEVELS.find((l) => l.id === e.selection.level)?.short ?? ''} level`;
  if (s.kind === 'options') return s.options.find((o) => o.id === e.selection.optionId)?.label ?? '';
  if (s.kind === 'perHour') return e.selection.hours ? `${e.selection.hours} hours` : 'Hours not entered';
  return s.unit ? s.unit.charAt(0).toUpperCase() + s.unit.slice(1) : '';
}

export function PointsView({
  entries,
  settings,
  onSettings,
  onRemove,
  onEdit,
  onReplaceAll,
  onGoCheck,
}: {
  entries: Entry[];
  settings: Settings;
  onSettings: (s: Settings) => void;
  onRemove: (id: string) => void;
  onEdit: (e: Entry) => void;
  onReplaceAll: (e: Entry[]) => void;
  onGoCheck: () => void;
}) {
  const totals = computeTotals(entries, settings);
  const fileRef = useRef<HTMLInputElement>(null);
  const target = TARGETS[settings.studentType];
  const left = Math.max(0, target.total - totals.counted);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ app: 'ktu-points-checker', version: 1, settings, entries }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `my-activity-points-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJson = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      const list: Entry[] = Array.isArray(data) ? data : data.entries;
      if (!Array.isArray(list) || list.some((e) => typeof e.ruleId !== 'string' || !RULE_BY_ID[e.ruleId])) throw new Error();
      if (entries.length && !confirm(`Replace your ${entries.length} current activities with the ${list.length} in this file?`)) return;
      onReplaceAll(list);
      if (data.settings) onSettings({ ...settings, ...data.settings });
    } catch {
      alert('This file isn\'t a backup from KTU Points Checker. Choose the .json file you saved with Back up.');
    }
  };

  return (
    <div>
      {/* Totals */}
      <section aria-labelledby="total-h">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 id="total-h" className="text-lg font-semibold text-ink-soft">Points that count</h1>
            <p className="mt-1 leading-none">
              <span className="numeral text-[5.5rem] leading-[0.85] sm:text-[7rem]">{totals.counted}</span>
              <span className="numeral ml-2 text-3xl text-ink-faint">of {target.total}</span>
            </p>
            <p className="mt-3 text-ink-soft">
              {totals.done ? 'Requirement met.' : `${left} more to go, with at least ${target.perGroup} from each group.`}
            </p>
          </div>
          <div className="no-print grid w-full gap-4 sm:w-auto sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="stype">I am a</label>
              <select id="stype" className="field" value={settings.studentType} onChange={(e) => onSettings({ ...settings, studentType: e.target.value as StudentType })}>
                {Object.entries(TARGETS).map(([k, v]) => <option key={k} value={k}>{v.label} ({v.total} points)</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="pstart">My course started on</label>
              <input id="pstart" type="date" className="field" aria-describedby="pstart-help" value={settings.programmeStart} onChange={(e) => onSettings({ ...settings, programmeStart: e.target.value })} />
              <p id="pstart-help" className="mt-1 text-xs text-ink-faint">Flags certificates dated before you joined.</p>
            </div>
          </div>
        </div>

        {totals.done && (
          <div className="mt-5"><Note tone="ok" icon={<PartyPopper size={16} />}>You have at least {target.perGroup} points in every group and {target.total} in total. Take your Activity Points File to your SFA to verify.</Note></div>
        )}

        <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-paper-rule bg-paper-rule sm:grid-cols-3">
          {([1, 2, 3] as GroupId[]).map((g) => {
            const gt = totals.groups[g];
            const need = Math.max(0, gt.target - gt.counted);
            return (
              <div key={g} className="bg-paper-raised">
                <div className={`flex items-baseline justify-between px-5 py-2.5 ${groupStyle(g).band}`}>
                  <span className={`display text-lg ${groupStyle(g).text}`}>{GROUP_INFO[g].name}</span>
                  <span className={`numeral text-xl ${groupStyle(g).text}`}>{gt.counted}<span className="text-base opacity-70"> / {gt.target}</span></span>
                </div>
                <div className="px-5 pb-4 pt-3.5">
                  <Meter value={gt.counted} max={gt.target} group={g} />
                  <p className="mt-2 text-sm text-ink-soft">
                    {need ? `${need} more needed` : 'Done'}
                    {gt.raw > gt.counted && `. ${gt.raw - gt.counted} points over the limits don't count.`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {totals.warnings.length > 0 && (
        <div className="mt-6 space-y-2">
          {totals.warnings.map((w, i) => <Note key={i} tone="warn" icon={<AlertTriangle size={16} />}>{w}</Note>)}
        </div>
      )}

      {/* Ledger */}
      <section className="mt-12" aria-labelledby="ledger-h">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-2">
          <h2 id="ledger-h" className="display text-2xl">My activities <span className="text-ink-faint">({entries.length})</span></h2>
          <div className="no-print -mr-2 flex flex-wrap">
            {entries.length > 0 && <button type="button" className="btn-quiet px-3" onClick={exportJson}><Download size={16} /> Back up</button>}
            <button type="button" className="btn-quiet px-3" onClick={() => fileRef.current?.click()}><Upload size={16} /> Restore</button>
            {entries.length > 0 && <button type="button" className="btn-quiet px-3" onClick={() => window.print()}><Printer size={16} /> Print</button>}
            <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ''; }} />
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="py-14">
            <p className="display text-xl">No activities yet</p>
            <p className="mt-1 max-w-md text-ink-soft">Check a certificate and add it here. Your total and what each group still needs will show up above. Have a backup file? Use Restore.</p>
            <button type="button" className="btn-primary mt-5" onClick={onGoCheck}>Check a certificate</button>
          </div>
        ) : (
          <ul className="divide-y divide-paper-rule">
            {totals.entries.map(({ entry, raw, counted, capped }) => {
              const rule = RULE_BY_ID[entry.ruleId];
              return (
                <li key={entry.id} className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <GroupTag group={rule.group} />
                      <span className="text-sm text-ink-faint">Section {rule.sr}</span>
                      {entry.date && <span className="text-sm text-ink-faint">{new Date(entry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                    </div>
                    <p className="mt-1.5 font-semibold">{entry.title || rule.title}</p>
                    <p className="text-sm text-ink-soft">{entry.title ? `${rule.title}. ` : ''}{selectionLabel(entry)}</p>
                    {capped && <p className="mt-1 text-sm text-warn">{capped}</p>}
                  </div>
                  <div className="flex items-start gap-1">
                    <div className="mr-1 min-w-[2.5rem] text-right sm:mr-2">
                      <div className="numeral text-3xl leading-none">{counted}</div>
                      {counted !== raw && <div className="mt-1 text-xs text-ink-faint"><s>{raw}</s> claimed</div>}
                    </div>
                    <button type="button" className="btn-quiet no-print h-11 w-11 px-0" aria-label={`Edit ${entry.title || rule.title}`} onClick={() => onEdit(entry)}><Pencil size={17} /></button>
                    <button type="button" className="btn-quiet no-print hidden h-11 w-11 px-0 hover:text-[#A3243B] sm:inline-flex" aria-label={`Remove ${entry.title || rule.title}`} onClick={() => onRemove(entry.id)}><Trash2 size={17} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <p className="mt-8 max-w-prose text-sm text-ink-faint">
        Saved only in this browser. Use Back up to keep a copy or move it to another device. These are estimates; your SFA decides the final points.
      </p>
    </div>
  );
}
