// The student's own list of activities, kept only in this browser (localStorage).
import { CAP_BY_KEY, GROUP_MAX, RULE_BY_ID, TARGETS, type GroupId, type StudentType } from '../data/rules';
import { pointsFor, type Selection } from './analyze';

export interface Entry {
  id: string;
  ruleId: string;
  selection: Selection;
  title: string;
  date: string; // yyyy-mm-dd, may be empty
  note?: string;
  addedAt: number;
}

export interface Settings {
  studentType: StudentType;
  programmeStart: string; // yyyy-mm-dd, may be empty
}

export interface EntryResult {
  entry: Entry;
  raw: number;
  counted: number;
  capped: string | null;
}

export interface GroupTotal {
  group: GroupId;
  raw: number;
  counted: number;
  target: number;
}

export interface Totals {
  entries: EntryResult[];
  groups: Record<GroupId, GroupTotal>;
  counted: number;
  target: number;
  done: boolean;
  warnings: string[];
}

const ENTRIES_KEY = 'ktu-points:entries';
const SETTINGS_KEY = 'ktu-points:settings';

export function loadEntries(): Entry[] {
  try {
    return JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? '[]');
  } catch {
    return [];
  }
}
export function saveEntries(e: Entry[]) {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(e));
}
export function loadSettings(): Settings {
  try {
    return { studentType: 'regular', programmeStart: '', ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') };
  } catch {
    return { studentType: 'regular', programmeStart: '' };
  }
}
export function saveSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/**
 * Applies the handbook's limits in date order:
 * 1. each segment's maximum (e.g. blood donation max 10),
 * 2. at most 40 counted points from each group.
 */
export function computeTotals(entries: Entry[], settings: Settings): Totals {
  const target = TARGETS[settings.studentType];
  const ordered = [...entries].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.addedAt - b.addedAt);
  const capUsed = new Map<string, number>();
  const groupUsed: Record<GroupId, number> = { 1: 0, 2: 0, 3: 0 };
  const groupRaw: Record<GroupId, number> = { 1: 0, 2: 0, 3: 0 };
  const results: EntryResult[] = [];
  const warnings: string[] = [];

  for (const entry of ordered) {
    const rule = RULE_BY_ID[entry.ruleId];
    if (!rule) continue;
    const raw = pointsFor(rule, entry.selection) ?? 0;
    const cap = CAP_BY_KEY[rule.cap];
    const usedInCap = capUsed.get(rule.cap) ?? 0;
    const capLeft = Math.max(0, (cap?.max ?? Infinity) - usedInCap);
    const groupLeft = Math.max(0, GROUP_MAX - groupUsed[rule.group]);
    let counted = Math.min(raw, capLeft, groupLeft);
    let capped: string | null = null;
    if (counted < raw) {
      capped = capLeft <= groupLeft
        ? `Limit reached: ${cap.label} counts at most ${cap.max} points.`
        : `Group ${['I', 'II', 'III'][rule.group - 1]} already has ${GROUP_MAX} counted points.`;
    }
    counted = Math.max(0, counted);
    capUsed.set(rule.cap, usedInCap + counted);
    groupUsed[rule.group] += counted;
    groupRaw[rule.group] += raw;
    results.push({ entry, raw, counted, capped });
  }

  // Same event added twice (e.g. participation + winner): only one should count.
  const seen = new Map<string, Entry>();
  for (const e of ordered) {
    const key = e.title.trim().toLowerCase();
    if (!key) continue;
    const prev = seen.get(key);
    if (prev && RULE_BY_ID[prev.ruleId]?.cap === RULE_BY_ID[e.ruleId]?.cap) {
      warnings.push(`"${e.title}" is listed more than once. For the same event, only your highest achievement counts (winning replaces participation).`);
    }
    seen.set(key, e);
  }
  if (settings.programmeStart) {
    const early = ordered.filter((e) => e.date && e.date < settings.programmeStart);
    if (early.length) warnings.push(`${early.length} activit${early.length === 1 ? 'y is' : 'ies are'} dated before your programme started and will not count.`);
  }

  const groups = Object.fromEntries(
    ([1, 2, 3] as GroupId[]).map((g) => [g, { group: g, raw: groupRaw[g], counted: groupUsed[g], target: target.perGroup }]),
  ) as Record<GroupId, GroupTotal>;
  const counted = groupUsed[1] + groupUsed[2] + groupUsed[3];
  const done = ([1, 2, 3] as GroupId[]).every((g) => groupUsed[g] >= target.perGroup) && counted >= target.total;
  // Show newest first in the UI.
  results.sort((a, b) => b.entry.addedAt - a.entry.addedAt);
  return { entries: results, groups, counted, target: target.total, done, warnings };
}
