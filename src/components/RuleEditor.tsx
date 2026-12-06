import { LEVELS, RULE_BY_ID, RULES, GROUP_INFO, type GroupId, type Level } from '../data/rules';
import { pointsFor, type Selection } from '../lib/analyze';

export interface Draft {
  ruleId: string;
  selection: Selection;
  title: string;
  date: string;
}

export function defaultSelection(ruleId: string): Selection {
  const r = RULE_BY_ID[ruleId];
  if (!r) return {};
  if (r.scoring.kind === 'levels') return { level: 'college' };
  if (r.scoring.kind === 'options') return { optionId: r.scoring.options[0].id };
  return {};
}

export function RuleEditor({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  const rule = RULE_BY_ID[draft.ruleId];
  const set = (patch: Partial<Draft>) => onChange({ ...draft, ...patch });
  const setSel = (patch: Partial<Selection>) => set({ selection: { ...draft.selection, ...patch } });
  const pts = rule ? pointsFor(rule, draft.selection) : null;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="rule">Handbook section</label>
        <select
          id="rule"
          className="field"
          value={draft.ruleId}
          onChange={(e) => set({ ruleId: e.target.value, selection: defaultSelection(e.target.value) })}
        >
          {!draft.ruleId && <option value="">Choose the activity…</option>}
          {([1, 2, 3] as GroupId[]).map((g) => (
            <optgroup key={g} label={`${GROUP_INFO[g].name}: ${GROUP_INFO[g].summary}`}>
              {RULES.filter((r) => r.group === g).map((r) => (
                <option key={r.id} value={r.id}>{r.sr}  {r.title}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {rule?.scoring.kind === 'levels' && (
        <fieldset className="sm:col-span-2">
          <legend className="label">Level of the event</legend>
          <div className="grid grid-cols-5 overflow-hidden rounded-md border border-paper-rule">
            {LEVELS.map((l, i) => {
              const on = draft.selection.level === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSel({ level: l.id as Level })}
                  aria-pressed={on}
                  className={`flex min-h-[56px] flex-col items-center justify-center border-l border-paper-rule px-1 py-2 first:border-l-0 transition-colors ${on ? 'bg-stamp text-white' : 'bg-paper-raised hover:bg-paper-sunk'}`}
                >
                  <span className="text-[0.8125rem] font-semibold leading-tight">{l.short === 'International' ? <>Inter&shy;national</> : l.short}</span>
                  <span className={`numeral text-lg leading-tight ${on ? '' : 'text-ink-soft'}`}>
                    {rule.scoring.kind === 'levels' ? rule.scoring.points[i] : 0}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {rule?.scoring.kind === 'options' && (
        <fieldset className="sm:col-span-2">
          <legend className="label">Which one applies?</legend>
          <div className="divide-y divide-paper-rule overflow-hidden rounded-md border border-paper-rule bg-paper-raised">
            {rule.scoring.options.map((o) => {
              const on = draft.selection.optionId === o.id;
              return (
                <label key={o.id} className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-[0.9375rem] transition-colors ${on ? 'bg-stamp-soft' : 'hover:bg-paper-sunk'}`}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="opt" className="h-4 w-4 accent-[#3743C4]" checked={on} onChange={() => setSel({ optionId: o.id })} />
                    {o.label}
                  </span>
                  <span className="numeral text-lg">{o.points}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {rule?.scoring.kind === 'perHour' && (
        <div className="sm:col-span-2">
          <label className="label" htmlFor="hours">Course hours</label>
          <input
            id="hours"
            type="number"
            inputMode="numeric"
            min={0}
            max={400}
            className="field max-w-[10rem]"
            value={draft.selection.hours ?? ''}
            placeholder="e.g. 40"
            onChange={(e) => setSel({ hours: e.target.value ? Number(e.target.value) : undefined })}
          />
          <p className="mt-1.5 text-sm text-ink-faint">1 point per hour. Check the course page if the certificate doesn't say.</p>
        </div>
      )}

      <div>
        <label className="label" htmlFor="title">Activity name</label>
        <input id="title" className="field" value={draft.title} placeholder="e.g. Dhwani 2025, group dance" onChange={(e) => set({ title: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="date">Date</label>
        <input id="date" type="date" className="field" value={draft.date} onChange={(e) => set({ date: e.target.value })} />
      </div>

      <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3 sm:col-span-2">
        <span className="font-semibold">Points for this certificate</span>
        <span className="numeral text-4xl leading-none text-stamp">{pts ?? '—'}</span>
      </div>
    </div>
  );
}
