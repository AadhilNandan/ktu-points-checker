import { useId, type ReactNode } from 'react';
import { CAP_BY_KEY, GROUP_INFO, LEVELS, type GroupId, type Rule } from '../data/rules';

const GROUP_STYLE: Record<GroupId, { tag: string; band: string; fill: string; text: string; soft: string }> = {
  1: { tag: 'bg-g1-band text-g1', band: 'bg-g1-band', fill: 'bg-g1', text: 'text-g1', soft: 'bg-g1-soft' },
  2: { tag: 'bg-g2-band text-g2', band: 'bg-g2-band', fill: 'bg-g2', text: 'text-g2', soft: 'bg-g2-soft' },
  3: { tag: 'bg-g3-band text-g3', band: 'bg-g3-band', fill: 'bg-g3', text: 'text-g3', soft: 'bg-g3-soft' },
};
export const groupStyle = (g: GroupId) => GROUP_STYLE[g];

export function GroupTag({ group }: { group: GroupId }) {
  return (
    <span className={`inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold ${GROUP_STYLE[group].tag}`}>
      {GROUP_INFO[group].name}
    </span>
  );
}

export function ruleRef(rule: Rule): string {
  return `Section ${rule.sr}, page ${rule.page}`;
}

export function capSummary(rule: Rule): string {
  const c = CAP_BY_KEY[rule.cap];
  return c ? `Up to ${c.max} points for ${c.label.charAt(0).toLowerCase()}${c.label.slice(1)}.` : '';
}

export function scoringSummary(rule: Rule): string {
  const s = rule.scoring;
  switch (s.kind) {
    case 'levels': return LEVELS.map((l, i) => `${l.short} ${s.points[i]}`).join(', ');
    case 'fixed': return `${s.points} points${s.unit ? ` ${s.unit}` : ''}`;
    case 'options': return s.options.map((o) => `${o.label}: ${o.points}`).join('; ');
    case 'perHour': return `${s.pointsPerHour} point per hour`;
  }
}

export function Meter({ value, max, group }: { value: number; max: number; group?: GroupId }) {
  const pct = Math.min(100, (value / Math.max(1, max)) * 100);
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-sm bg-paper-sunk" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className={`h-full transition-[width] duration-500 ${group ? GROUP_STYLE[group].fill : 'bg-stamp'}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Note({ tone, icon, children }: { tone: 'info' | 'warn' | 'ok'; icon?: ReactNode; children: ReactNode }) {
  const styles = {
    info: 'border-paper-rule text-ink-soft',
    warn: 'border-warn-line bg-warn-soft text-warn',
    ok: 'border-ok-line bg-ok-soft text-ok',
  };
  return (
    <div className={`flex gap-2.5 rounded-md border px-3.5 py-2.5 text-sm ${styles[tone]}`} data-tone={tone}>
      {icon && <span className="mt-[3px] shrink-0">{icon}</span>}
      <div>{children}</div>
    </div>
  );
}

/**
 * The verdict, drawn as a rubber stamp: points in the middle, the handbook
 * section around the ring, like the advisor's verification stamp on a file.
 */
export function Stamp({ points, section, group, className = 'w-[156px]' }: { points: number | null; section: string; group: GroupId; className?: string }) {
  const id = useId().replace(/:/g, '');
  const ring = `SECTION ${section}  •  ${GROUP_INFO[group].name.toUpperCase()}  •  ACTIVITY POINTS  •  `;
  const big = points !== null && points >= 100;
  return (
    <div className={`stamp-land aspect-square shrink-0 text-stamp ${className}`} aria-label={points === null ? `Section ${section}: points not set yet` : `${points} points under section ${section}`} role="img">
      <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true">
        <defs>
          <path id={`ring-${id}`} d="M100,100 m-79,0 a79,79 0 1,1 158,0 a79,79 0 1,1 -158,0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="4" />
        <circle cx="100" cy="100" r="64" fill="none" stroke="currentColor" strokeWidth="2" />
        <text fill="currentColor" style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.06em', fontStretch: '80%' }}>
          <textPath href={`#ring-${id}`} startOffset="0" textLength="490" lengthAdjust="spacing">{ring}</textPath>
        </text>
        <text x="100" y={points === null ? 118 : big ? 120 : 124} textAnchor="middle" fill="currentColor"
          style={{ fontSize: points === null ? 52 : big ? 62 : 76, fontWeight: 800, fontStretch: '72%' }}>
          {points ?? '?'}
        </text>
        <text x="100" y="148" textAnchor="middle" fill="currentColor" style={{ fontSize: 15, fontWeight: 600, fontStretch: '90%' }}>
          {points === 1 ? 'point' : 'points'}
        </text>
      </svg>
    </div>
  );
}
