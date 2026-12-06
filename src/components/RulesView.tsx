import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { GENERAL_RULES, GROUP_INFO, LEVELS, RULES, TARGETS, type GroupId, type Rule } from '../data/rules';
import { capSummary, groupStyle } from './ui';

function Points({ r }: { r: Rule }) {
  const s = r.scoring;
  if (s.kind === 'levels') {
    return (
      <div className="grid max-w-md grid-cols-5 border-y border-paper-rule text-center">
        {LEVELS.map((l, i) => (
          <div key={l.id} className="border-l border-paper-rule py-1.5 first:border-l-0">
            <div className="text-xs text-ink-faint">{l.short === 'International' ? 'Intl.' : l.short}</div>
            <div className="numeral text-lg leading-tight">{s.points[i]}</div>
          </div>
        ))}
      </div>
    );
  }
  if (s.kind === 'options') {
    return (
      <ul className="max-w-xl divide-y divide-paper-rule text-sm">
        {s.options.map((o) => (
          <li key={o.id} className="flex justify-between gap-4 py-1.5">
            <span className="text-ink-soft">{o.label}</span><span className="numeral text-base">{o.points}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (s.kind === 'fixed') return <p className="text-sm"><span className="numeral text-xl">{s.points}</span> <span className="text-ink-soft">points{s.unit ? ` ${s.unit}` : ''}</span></p>;
  return <p className="text-sm"><span className="numeral text-xl">1</span> <span className="text-ink-soft">point per hour of an approved course</span></p>;
}

export function RulesView() {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<GroupId | 0>(0);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return RULES.filter((r) =>
      (!group || r.group === group) &&
      (!s || [r.sr, r.title, r.detail, r.head, r.evidence, ...r.strong].join(' ').toLowerCase().includes(s)),
    );
  }, [q, group]);

  return (
    <div>
      <h1 className="display text-4xl sm:text-5xl">The handbook, searchable</h1>
      <p className="mt-3 max-w-prose text-lg text-ink-soft">
        Every rule from the KTU Activity Points Handbook, 2024 Scheme, for B.Tech, B.Des, BBA and BCA. Section and page numbers match the printed handbook.
      </p>

      <dl className="mt-6 grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-3">
        {Object.values(TARGETS).map((t) => (
          <div key={t.label} className="border-t border-paper-rule pt-2">
            <dt className="text-sm font-semibold">{t.label}</dt>
            <dd className="text-sm text-ink-soft"><span className="numeral text-lg text-ink">{t.total}</span> points, {t.perGroup} from each group</dd>
          </div>
        ))}
      </dl>

      <details className="group mt-6 max-w-3xl border-y border-paper-rule">
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between font-semibold">
          General rules that apply to everything
          <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
        </summary>
        <ol className="list-decimal space-y-2 pb-4 pl-5 text-ink-soft marker:text-ink-faint">
          {GENERAL_RULES.map((g, i) => <li key={i}>{g}</li>)}
        </ol>
      </details>

      <div className="sticky top-0 z-10 -mx-5 mt-8 flex gap-2 sm:gap-3 border-b border-paper-rule bg-paper/95 px-5 py-3 backdrop-blur">
        <div className="relative min-w-0 flex-1">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input className="field pl-10" type="search" aria-label="Search the handbook" placeholder="Search: blood, NPTEL, intern" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex overflow-hidden rounded-md border border-paper-rule bg-paper-raised" role="group" aria-label="Filter by group">
          {([0, 1, 2, 3] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              aria-pressed={group === g}
              aria-label={g === 0 ? 'All groups' : GROUP_INFO[g].name}
              className={`min-h-[44px] border-l border-paper-rule px-3 text-sm font-semibold first:border-l-0 sm:px-3.5 ${group === g ? 'bg-ink text-white' : 'text-ink-soft hover:bg-paper-sunk'}`}
            >
              {g === 0 ? 'All' : <><span className="sm:hidden">{['', 'I', 'II', 'III'][g]}</span><span className="hidden sm:inline">{GROUP_INFO[g].name}</span></>}
            </button>
          ))}
        </div>
      </div>

      {([1, 2, 3] as GroupId[]).map((g) => {
        const rows = list.filter((r) => r.group === g);
        if (!rows.length) return null;
        return (
          <section key={g} className="mt-8" aria-labelledby={`g${g}-h`}>
            <div className={`rounded-t-lg px-5 py-3 ${groupStyle(g).band}`}>
              <h2 id={`g${g}-h`} className={`display text-xl ${groupStyle(g).text}`}>{GROUP_INFO[g].name}</h2>
              <p className={`text-sm ${groupStyle(g).text}`}>{GROUP_INFO[g].summary}. At most 40 points count.</p>
            </div>
            <ul className="divide-y divide-paper-rule rounded-b-lg border border-t-0 border-paper-rule bg-paper-raised">
              {rows.map((r) => (
                <li key={r.id} className="grid gap-3 px-5 py-5 md:grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-6">
                  <div className={`numeral text-2xl leading-none ${groupStyle(g).text}`}>{r.sr}</div>
                  <div className="min-w-0">
                    <h3 className="font-semibold">{r.title}</h3>
                    {r.detail && <p className="mt-1 text-sm text-ink-soft">{r.detail}</p>}
                    <p className="mt-2 text-sm text-ink-faint">{capSummary(r)} Page {r.page}.</p>
                    {r.notes?.map((n, i) => <p key={i} className="mt-1 text-sm text-ink-faint">{n}</p>)}
                  </div>
                  <div className="min-w-0 space-y-3">
                    <Points r={r} />
                    <p className="text-sm text-ink-soft"><span className="font-semibold text-ink">Proof: </span>{r.evidence}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {list.length === 0 && <p className="py-12 text-ink-soft">Nothing in the handbook matches “{q}”. Try a shorter word, like “intern” or “paper”.</p>}
    </div>
  );
}
