// Turns certificate text into a suggested handbook rule, with points and the
// reasons for every decision. Pure functions, no network: easy to test.
import { RULES, RULE_BY_ID, LEVELS, type Level, type Rule } from '../data/rules';

export interface Selection {
  level?: Level;
  optionId?: string;
  hours?: number;
}

export interface Detected {
  level: Level | null;
  levelPhrase: string | null;
  position: 1 | 2 | 3 | null;
  positionPhrase: string | null;
  team: boolean;
  premier: string | null;
  hours: number | null;
  weeks: number | null;
  durationDays: number | null;
  dates: Date[];
  title: string | null;
}

export interface Candidate {
  rule: Rule;
  score: number;
  confidence: 'high' | 'medium' | 'low';
  reasons: string[];
  warnings: string[];
  selection: Selection;
  points: number | null;
}

export interface Analysis {
  detected: Detected;
  candidates: Candidate[];
}

// ─── text helpers ──────────────────────────────────────────

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const phraseCache = new Map<string, RegExp>();
function phraseRe(p: string): RegExp {
  let re = phraseCache.get(p);
  if (!re) {
    // Word boundaries so "nic" doesn't match "technical" and "gate" doesn't match "delegate".
    re = new RegExp(`(^|[^a-z0-9])${escapeRe(p)}($|[^a-z0-9])`);
    phraseCache.set(p, re);
  }
  return re;
}

export function has(t: string, p: string): boolean {
  return phraseRe(p).test(t);
}

function firstMatch(t: string, res: RegExp[]): RegExpMatchArray | null {
  for (const re of res) {
    const m = t.match(re);
    if (m) return m;
  }
  return null;
}

// ─── detection ─────────────────────────────────────────────

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export function parseDates(t: string): Date[] {
  const out: Date[] = [];
  const add = (y: number, m: number, d: number) => {
    if (y < 100) y += 2000;
    if (y < 2015 || y > 2040 || m < 0 || m > 11 || d < 1 || d > 31) return;
    out.push(new Date(y, m, d));
  };
  // 12/03/2025, 12-03-2025, 12.03.2025 (Indian day-first order)
  for (const m of t.matchAll(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})\b/g)) {
    add(+m[3], +m[2] - 1, +m[1]);
  }
  // 2025-03-12
  for (const m of t.matchAll(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g)) add(+m[1], +m[2] - 1, +m[3]);
  // 12th March 2025, 12 Mar, 2025
  for (const m of t.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:of\s+)?([a-z]{3})[a-z]*\.?,?\s*(20\d{2})\b/g)) {
    const mi = MONTHS.indexOf(m[2]);
    if (mi >= 0) add(+m[3], mi, +m[1]);
  }
  // March 12, 2025 / March 12th 2025
  for (const m of t.matchAll(/\b([a-z]{3})[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s*(20\d{2})\b/g)) {
    const mi = MONTHS.indexOf(m[1]);
    if (mi >= 0) add(+m[3], mi, +m[2]);
  }
  out.sort((a, b) => a.getTime() - b.getTime());
  return out;
}

// Phrases containing level words that are names, not levels.
const LEVEL_NOISE = [
  'national service scheme', 'national cadet corps', 'national institute of technology', 'national importance',
  'national health mission', 'national sports organization', 'national sports organisation', 'national integration camp',
  'national youth festival', 'national highway', 'international centre for free and open source', 'nirf',
  'national institutional ranking', 'state bank', 'kerala state sports council', 'state blood transfusion',
  'state nss cell', 'university nss cell', 'technological university', 'central university', 'international airport',
];

function detectLevel(t: string): { level: Level | null; phrase: string | null } {
  let s = t;
  for (const n of LEVEL_NOISE) s = s.split(n).join(' ');
  const checks: [Level, RegExp][] = [
    ['international', /\b(international|global|world)\b[^.]{0,40}?(level|event|conference|competition|hackathon|championship|summit|fest|olympiad|challenge)|\binternational\b/],
    ['national', /\b(national[- ]level|all[- ]india|nationwide|inter[- ]?state)\b|\bnational\b/],
    ['state', /\b(state[- ]level|inter[- ]?zone|inter[- ]?zonal|university[- ]level|ktu (?:arts|sports|tech) fest|kerala state|state[- ]wide|all[- ]kerala|kerala[- ]level)\b|\bstate\b/],
    ['zonal', /\b(zonal|zone[- ]level|ktu zone|regional)\b/],
    ['college', /\b(college[- ]level|intra[- ]?college|department[- ]level|in[- ]house|inter[- ]?collegiate|inter[- ]?college|institute[- ]level|campus[- ]level)\b/],
  ];
  for (const [level, re] of checks) {
    const m = s.match(re);
    if (m) return { level, phrase: m[0].trim() };
  }
  return { level: null, phrase: null };
}

function detectPosition(t: string): { position: 1 | 2 | 3 | null; phrase: string | null } {
  const third = firstMatch(t, [/\b(third|3rd|iii)\s+(prize|place|position|rank)\b/, /\bsecond runner[s]?[- ]?up\b/, /\bsecured (the )?third\b/]);
  const second = firstMatch(t, [/\b(second|2nd|ii)\s+(prize|place|position|rank)\b/, /\b(first )?runner[s]?[- ]?up\b/, /\bsecured (the )?second\b/]);
  const first = firstMatch(t, [/\b(first|1st)\s+(prize|place|position|rank)\b/, /\bwinners?\b/, /\bchampions?\b/, /\bsecured (the )?first\b/, /\bwon (the )?first\b/, /\bgold medal\b/]);
  if (third) return { position: 3, phrase: third[0] };
  if (second && !/second runner/.test(second[0])) return { position: 2, phrase: second[0] };
  if (first) return { position: 1, phrase: first[0] };
  return { position: null, phrase: null };
}

const PREMIER_RES: RegExp[] = [
  /\bindian institute of technology\b[^,\n]{0,25}/,
  /\biit[- ]?(madras|bombay|delhi|kanpur|kharagpur|roorkee|guwahati|hyderabad|palakkad|tirupati|bhubaneswar|gandhinagar|indore|jodhpur|mandi|patna|ropar|bhilai|dharwad|goa|jammu|varanasi|bhu|ism dhanbad)\b/,
  /\bnational institute of technology\b[^,\n]{0,25}/,
  /\bnit[- ](calicut|trichy|tiruchirappalli|surathkal|karnataka|warangal|rourkela|puducherry|goa|delhi)\b/,
  /\bindian institute of information technology\b[^,\n]{0,25}/,
  /\biiit[- ]?(kottayam|hyderabad|bangalore|delhi|allahabad|kerala|trichy)\b/,
  /\bindian institute of science\b/, /\biisc\b/, /\biiser\b/, /\bcentral university\b/,
  /\binstitution of national importance\b/, /\bnirf\b/, /\bnptel\b/,
];

function detectPremier(t: string): string | null {
  const m = firstMatch(t, PREMIER_RES);
  return m ? m[0].trim() : null;
}

function detectHours(t: string): { hours: number | null; weeks: number | null } {
  const h = t.match(/\b(\d{1,3}(?:\.\d)?)\s*(?:\+\s*)?(?:hours|hrs|hour|hr)\b/);
  const w = t.match(/\b(\d{1,2})\s*[- ]?weeks?\b/);
  return { hours: h ? parseFloat(h[1]) : null, weeks: w ? parseInt(w[1], 10) : null };
}

/** A short stretch of the certificate around a matched phrase, as printed. */
function quote(raw: string, phrase: string): string | null {
  const flat = raw.replace(/\s+/g, ' ');
  const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*'), 'i');
  const m = re.exec(flat);
  if (!m) return null;
  const a = Math.max(0, m.index - 40);
  const b = Math.min(flat.length, m.index + m[0].length + 40);
  let s = flat.slice(a, b);
  if (a > 0) s = '…' + s.replace(/^\S*\s/, '');
  if (b < flat.length) s = s.replace(/\s\S*$/, '') + '…';
  s = s.trim();
  return looksGarbled(s) ? null : s;
}

/** OCR noise: lots of symbols or one- and two-letter fragments. */
function looksGarbled(s: string): boolean {
  const letters = (s.match(/[A-Za-z]/g) ?? []).length;
  if (letters < s.replace(/\s/g, '').length * 0.7) return true;
  if (/[|{}[\]=<>~_\\]/.test(s)) return true;
  const words = s.split(/\s+/).filter(Boolean);
  const tiny = words.filter((w) => w.replace(/[^A-Za-z]/g, '').length <= 2 && !/^(of|in|on|at|to|by|an|a|&|ii|iii|iv|vi|ai|ml|it|cs|ec)$/i.test(w)).length;
  return words.length >= 3 && tiny / words.length > 0.35;
}

function detectTitle(raw: string): string | null {
  const t = detectTitleRaw(raw);
  return t && !looksGarbled(t) ? t.replace(/\s+/g, ' ').trim() : null;
}

function detectTitleRaw(raw: string): string | null {
  const lines = raw.split(/\n/).map((l) => l.trim());
  const m = raw.replace(/\s+/g, ' ').match(
    /(?:participat\w*|presented|completed|attended|secured[^.]{0,30}?)\s+(?:in|at|the course|the)\s+(?:the\s+)?["“']?([A-Z0-9][^".”\n]{3,70}?)["”']?\s+(?:held|organi[sz]ed|conducted|on|from|during|at)\b/,
  );
  if (m) return m[1].trim();
  // "...completing the course" followed by the course name on the next line.
  const ci = lines.findIndex((l) => /\b(the course|course titled|course on|course in)\s*:?\s*$/i.test(l));
  if (ci >= 0 && lines[ci + 1] && lines[ci + 1].length > 3) return lines[ci + 1];
  const inline = raw.match(/\b(?:the course|course titled|course on)\s*:?\s*["“']?([A-Z][^"”\n]{3,80})/);
  if (inline) return inline[1].trim();
  // An all-caps heading that looks like an event name, not a person or a stock phrase.
  const caps = lines.find((l) =>
    l.length > 8 && l.length < 60 && l.split(/\s+/).length >= 3 && /[A-Z]/.test(l) && l === l.toUpperCase() &&
    !/CERTIFICATE|PARTICIPATION|APPRECIATION|COMPLETION|ACHIEVEMENT|AWARDED|PRESENTED|UNIVERSITY|COLLEGE|^(MR|MS|MRS|DR)\b/.test(l));
  return caps ?? null;
}

export function detect(raw: string): Detected {
  const t = normalize(raw);
  const lvl = detectLevel(t);
  const pos = detectPosition(t);
  const { hours, weeks } = detectHours(t);
  const dates = parseDates(t);
  let durationDays: number | null = null;
  const range = t.match(/\bfrom\b(.{4,30}?)\b(?:to|till|until|-)\b(.{4,30}?)(?:[,.]|$| at | in )/);
  if (range) {
    const a = parseDates(range[1]);
    const b = parseDates(range[2]);
    if (a.length && b.length) durationDays = Math.round((b[0].getTime() - a[0].getTime()) / 86400000) + 1;
  }
  if (durationDays === null && dates.length >= 2) {
    const span = Math.round((dates[dates.length - 1].getTime() - dates[0].getTime()) / 86400000) + 1;
    if (span > 1 && span < 400) durationDays = span;
  }
  const monthsM = t.match(/\b(\d{1,2}|one|two|three|four|five|six)\s*[- ]?months?\b/);
  if (durationDays === null && monthsM) {
    const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
    const n = words[monthsM[1]] ?? parseInt(monthsM[1], 10);
    durationDays = Math.round(n * 30.4);
  }
  if (durationDays === null && weeks !== null) durationDays = weeks * 7;
  return {
    level: lvl.level,
    levelPhrase: lvl.phrase,
    position: pos.position,
    positionPhrase: pos.phrase,
    team: /\b(team|group event|group song|group dance|relay|doubles|squad)\b/.test(t),
    premier: detectPremier(t),
    hours,
    weeks,
    durationDays,
    dates,
    title: detectTitle(raw),
  };
}

// ─── option auto-pick ─────────────────────────────────────

function num(m: RegExpMatchArray | null, i = 1): number | null {
  return m ? parseFloat(m[i]) : null;
}

function pickTestOption(rule: Rule, t: string): { id?: string; why?: string } {
  if (rule.id === '2.21') {
    if (has(t, 'toefl')) {
      const s = num(t.match(/total\s*score\D{0,12}(\d{2,3})/)) ?? num(t.match(/\btotal\D{0,6}(\d{2,3})\b/));
      if (s !== null) {
        const id = s >= 105 ? 'toefl30' : s >= 95 ? 'toefl25' : s >= 80 ? 'toefl20' : undefined;
        return { id, why: `TOEFL total score ${s} found${id ? '' : ' (below 80, no points)'}` };
      }
      return { why: 'TOEFL found, but the total score could not be read. Pick your band below.' };
    }
    if (has(t, 'ielts')) {
      const s = num(t.match(/overall\s*band\s*(?:score)?\D{0,12}(\d(?:\.\d)?)/));
      if (s !== null) {
        const id = s >= 7.5 ? 'ielts30' : s >= 7 ? 'ielts25' : s >= 6.5 ? 'ielts20' : undefined;
        return { id, why: `IELTS overall band ${s} found${id ? '' : ' (below 6.5, no points)'}` };
      }
      return { why: 'IELTS found, but the overall band could not be read. Pick your band below.' };
    }
    if (has(t, 'pte') || has(t, 'pearson test of english')) {
      const s = num(t.match(/overall\s*(?:score)?\D{0,12}(\d{2})\b/));
      if (s !== null) {
        const id = s >= 76 ? 'pte30' : s >= 65 ? 'pte25' : s >= 58 ? 'pte20' : undefined;
        return { id, why: `PTE overall score ${s} found${id ? '' : ' (below 58, no points)'}` };
      }
    }
    if (has(t, 'bec higher') || /\bc1\b/.test(t)) return { id: 'bech', why: 'BEC Higher (C1) found' };
    if (has(t, 'bec vantage') || /\bb2\b/.test(t)) return { id: 'becv', why: 'BEC Vantage (B2) found' };
    if (has(t, 'bec preliminary') || /\bb1\b/.test(t)) return { id: 'becp', why: 'BEC Preliminary (B1) found' };
    return {};
  }
  if (rule.id === '2.22') {
    if (has(t, 'gate') || has(t, 'graduate aptitude test')) {
      const air = num(t.match(/all\s*india\s*rank\D{0,15}(\d{1,6})/)) ?? num(t.match(/\bair\b\D{0,6}(\d{1,6})/));
      if (air !== null && air > 0) {
        const id = air <= 5000 ? 'gate30' : air <= 15000 ? 'gate25' : 'gate20';
        return { id, why: `GATE All India Rank ${air} found` };
      }
      if (/qualified|valid/.test(t)) return { id: 'gate20', why: 'GATE qualified, no rank read' };
      return { why: 'GATE found, but the rank could not be read. Pick below.' };
    }
    if (has(t, 'gre') || has(t, 'graduate record examination')) {
      let s = num(t.match(/total\D{0,12}(\d{3})\b/));
      if (s === null) {
        const parts = [...t.matchAll(/\b(1[3-7]\d)\b/g)].map((m) => +m[1]).slice(0, 2);
        if (parts.length === 2) s = parts[0] + parts[1];
      }
      if (s !== null && s >= 260 && s <= 340) {
        const id = s >= 320 ? 'gre30' : s >= 310 ? 'gre25' : s >= 300 ? 'gre20' : undefined;
        return { id, why: `GRE total ${s} found${id ? '' : ' (below 300, no points)'}` };
      }
    }
    if (has(t, 'common admission test') || has(t, 'cat')) {
      const p = num(t.match(/overall[^0-9]{0,40}?(\d{2}(?:\.\d+)?)\s*(?:percentile)?/)) ?? num(t.match(/(\d{2}(?:\.\d+)?)\s*percentile/));
      if (p !== null && p <= 100) {
        const id = p >= 95 ? 'cat30' : p >= 90 ? 'cat25' : p >= 85 ? 'cat20' : undefined;
        return { id, why: `CAT overall percentile ${p} found${id ? '' : ' (below 85, no points)'}` };
      }
    }
    if (has(t, 'gmat')) {
      const s = num(t.match(/total\D{0,12}(\d{3})\b/));
      if (s !== null && s >= 200 && s <= 805) {
        const id = s >= 700 ? 'gmat30' : s >= 650 ? 'gmat25' : s >= 600 ? 'gmat20' : undefined;
        return { id, why: `GMAT total ${s} found${id ? '' : ' (below 600, no points)'}` };
      }
    }
  }
  return {};
}

function pickOption(rule: Rule, t: string, d: Detected): { id?: string; why?: string } {
  const any = (...ps: string[]) => ps.some((p) => has(t, p));
  switch (rule.id) {
    case '1.15': return any('national') ? { id: 'national', why: '"national" award mentioned' } : { id: 'state', why: 'State award assumed' };
    case '1.19':
      if (/\bc['"]?\s*certificate/.test(t) || has(t, "'c' certificate")) return { id: 'c', why: 'NCC "C" certificate found' };
      if (/\bb['"]?\s*certificate/.test(t) || has(t, "'b' certificate")) return { id: 'b', why: 'NCC "B" certificate found' };
      return { id: 'year', why: 'No B or C certificate found, so one-year NCC is assumed' };
    case '1.22': {
      const office = any('chairman', 'chairperson', 'vice chairman', 'vice chairperson', 'general secretary', 'secretary', 'treasurer', 'magazine editor', 'office bearer');
      if (any('university union')) return office ? { id: 'uob', why: 'University union office bearer' } : { id: 'umem', why: 'University union member' };
      return office ? { id: 'cob', why: 'Office-bearer title found (e.g. chairperson / secretary)' } : { id: 'cec', why: 'No office-bearer title, so executive committee member is assumed' };
    }
    case '2.8': case '2.10':
      return d.position === 1 ? { id: '1', why: 'First prize' } : { id: '23', why: 'Second or third prize' };
    case '2.11':
      if (any('chair', 'chairperson', 'secretary', 'chapter lead', 'branch lead')) return { id: 'lead', why: 'Chair / secretary / lead role found' };
      if (any('execom', 'executive committee', 'executive member')) return { id: 'exec', why: 'Executive committee role found' };
      if (any('coordinator', 'co-ordinator')) return { id: 'coord', why: 'Event coordinator role found' };
      return { id: 'member', why: 'Membership assumed' };
    case '2.12': case '2.16':
      return any('coordinator', 'co-ordinator') ? { id: 'coord', why: 'Event coordinator role found' } : { id: 'exec', why: 'Executive / office-bearer role assumed' };
    case '2.15':
      return any('coordinator', 'co-ordinator', 'convenor', 'convener') ? { id: 'coord', why: 'Coordinator / convenor role found' } : { id: 'exec', why: 'Executive committee member assumed' };
    case '2.18':
      if (/\bl5\b/.test(t)) return { id: 'l5', why: 'L5 project found' };
      if (/\bl2\b/.test(t)) return { id: 'l2', why: 'L2 project found' };
      if (/\bl1\b/.test(t)) return { id: 'l1', why: 'L1 project found' };
      if (any('leadership team', 'core member', 'core team')) return { id: 'lead', why: 'Leadership team role found' };
      if (any('volunteer')) return { id: 'vol', why: 'Volunteer found' };
      return { id: 'mem', why: 'Membership assumed' };
    case '2.19':
      if (any('ambassador', 'student lead', 'coordinator', 'co-ordinator')) return { id: 'lead', why: 'Lead / coordinator / ambassador role found' };
      if (any('internship', 'intern')) return { id: 'intern', why: 'FOSS internship found' };
      if (any('contribution', 'contributor', 'pull request', 'merged')) return { id: 'contrib', why: 'Open-source contribution found' };
      if (any('hackathon')) return { id: 'hack', why: 'ICFOSS hackathon / event found' };
      if (any('workshop', 'bootcamp', 'boot camp')) return { id: 'workshop', why: 'ICFOSS workshop / bootcamp found' };
      return { id: 'member', why: 'FOSS club membership assumed' };
    case '2.21': case '2.22': return pickTestOption(rule, t);
    case '3.4':
      if (any('project', 'prototype')) return { id: 'project', why: 'LEAP project found' };
      if (/\blp[123]\d\d\b/.test(t) || any('course')) return { id: 'course', why: 'LEAP course found' };
      return { id: 'boot', why: 'LEAP bootcamp assumed' };
    case '3.5':
      if (any('state level winner', 'state winner')) return { id: 'state', why: 'State level winner' };
      if (any('district')) return { id: 'district', why: 'District level winner / finalist' };
      if (any('preliminary', 'shortlisted')) return { id: 'prelim', why: 'Preliminary round winner' };
      return { id: 'idea', why: 'Idea submission assumed' };
    case '3.6':
      if (any('state level winner', 'state winner')) return { id: 'state', why: 'State level winner' };
      if (any('top 30', 'phase 3', 'phase-3', 'finalist')) return { id: 'top30', why: 'Top 30 / phase 3' };
      if (any('top 100', 'phase 2', 'phase-2')) return { id: 'top100', why: 'Top 100 / phase 2' };
      return { id: 'idea', why: 'Idea submission assumed' };
    case '3.7':
      if (any('gdc fellow', '6-month', 'six month', '6 month')) return { id: 'intern', why: '6-month internship' };
      if (any('fellowship')) return { id: 'fellow', why: 'Fellowship track' };
      if (any('learning track')) return { id: 'track', why: 'Learning track' };
      return { id: 'test', why: 'AI grading test assumed' };
    case '3.10':
      if (any('licensed', 'licence agreement', 'license agreement')) return { id: 'licensed', why: 'Licensed patent' };
      if (any('granted', 'grant of patent', 'patent number')) return { id: 'granted', why: 'Granted patent' };
      if (any('published', 'publication')) return { id: 'published', why: 'Published patent' };
      return { id: 'filed', why: 'Filed patent assumed' };
    case '3.14':
      if (/\bq[12]\b/.test(t)) return { id: 'q12', why: 'Q1–Q2 journal mentioned' };
      if (/\bq[34]\b/.test(t)) return { id: 'q34', why: 'Q3–Q4 journal mentioned' };
      return { why: 'Journal quartile not on the certificate. Check it on Scopus / SJR and pick below.' };
    case '3.15':
      if (d.position) return { id: String(d.position), why: `Position ${d.position} found` };
      return { why: 'No prize found. Only national hackathon winners get points here.' };
    case '3.16':
      if (d.position === 1) return { id: '1', why: 'First prize' };
      if (d.position) return { id: '23', why: 'Second / third prize' };
      return { id: 'p', why: 'Participation' };
  }
  return {};
}

// ─── points ───────────────────────────────────────────────

export function pointsFor(rule: Rule, sel: Selection): number | null {
  const s = rule.scoring;
  switch (s.kind) {
    case 'levels': {
      if (!sel.level) return null;
      return s.points[LEVELS.findIndex((l) => l.id === sel.level)];
    }
    case 'fixed': return s.points;
    case 'options': return s.options.find((o) => o.id === sel.optionId)?.points ?? null;
    case 'perHour': return sel.hours ? Math.floor(sel.hours * s.pointsPerHour) : null;
  }
}

// ─── main ─────────────────────────────────────────────────

function keywordScore(rule: Rule, t: string): { score: number; hits: string[]; strongHits: number } {
  let score = 0;
  let strongHits = 0;
  const hits: string[] = [];
  for (const p of rule.strong) if (has(t, p)) { score += 3; strongHits++; hits.push(p); }
  for (const p of rule.weak ?? []) if (has(t, p)) { score += 1; hits.push(p); }
  return { score, hits, strongHits };
}

const levelLabel = (l: Level) => LEVELS.find((x) => x.id === l)!.short;

export function analyze(raw: string, opts: { programmeStart?: Date | null } = {}): Analysis {
  const t = normalize(raw);
  const d = detect(raw);
  const isNssNcc = /\bnss\b|national service scheme|\bncc\b|national cadet corps|\bcadet\b/.test(t);
  const isCommunity = RULE_BY_ID['1.6'].strong.some((p) => has(t, p));

  const scored = new Map<string, { score: number; hits: string[]; strongHits: number }>();
  for (const rule of RULES) {
    if (rule.winnerOf) continue; // winner variants are chosen below
    const k = keywordScore(rule, t);
    if (rule.head === 'NSS / NCC' && !isNssNcc && rule.id !== '1.18') k.score *= 0.3;
    if (rule.id === '1.7' && !isCommunity) k.score = 0;
    if (rule.id === '1.7' && isCommunity) k.score += 6; // a week-long service beats two-day
    // Generic words alone ("training", "participation", "scorecard") are weak evidence.
    if (k.strongHits === 0) k.score *= 0.4;
    if (k.score > 0) scored.set(rule.id, k);
  }
  // If anything matched on specific phrases, drop rules that only matched generic words.
  if ([...scored.values()].some((k) => k.strongHits > 0)) {
    for (const [id, k] of scored) if (k.strongHits === 0) scored.delete(id);
  }

  // Paper presentations: premier institute -> 2.7, otherwise -> 2.9.
  if (scored.has('2.7') || scored.has('2.9')) {
    if (d.premier) scored.delete('2.9');
    else scored.delete('2.7');
  }
  // Internships: long vs short by duration.
  if (scored.has('2.20') && d.durationDays !== null && d.durationDays >= 105) {
    const k = scored.get('2.20')!;
    scored.set('3.3', { ...k, score: k.score + 4 });
    scored.delete('2.20');
  }
  // Hackathons: winners of national ones go to Group III.
  if (scored.has('3.15') && d.position) scored.get('3.15')!.score += 5;
  if (scored.has('3.15') && !d.position && scored.has('2.1')) scored.get('3.15')!.score -= 3;
  // NPTEL / online courses: prefer skilling over workshops.
  if (scored.has('3.17') && scored.has('2.5') && /nptel|swayam|spoken tutorial|online course/.test(t)) {
    scored.get('2.5')!.score -= 4;
  }

  const candidates: Candidate[] = [];
  for (const [id, k] of scored) {
    let rule = RULE_BY_ID[id];
    const reasons: string[] = [];
    const warnings: string[] = [];
    if (k.hits.length) {
      const q = quote(raw, k.hits[0]);
      reasons.push(q
        ? `The certificate says “${q}”`
        : `The certificate mentions ${k.hits.slice(0, 3).map((h) => `“${h}”`).join(', ')}`);
      if (q && k.hits.length > 1) reasons.push(`Also mentions ${k.hits.slice(1, 4).map((h) => `“${h}”`).join(', ')}`);
    }

    // Swap in the winner variant when a prize is found.
    const winnerVariants = RULES.filter((r) => r.winnerOf === id);
    if (winnerVariants.length && d.position) {
      const pick = winnerVariants.find((r) => !!r.teamEvent === d.team) ?? winnerVariants[0];
      rule = pick;
      reasons.push(`Prize found ("${d.positionPhrase}"), so the winner rule applies${pick.teamEvent ? ' (team event)' : winnerVariants.length > 1 ? ' (individual event)' : ''}. Participation points are not added on top.`);
    }

    const selection: Selection = {};
    if (rule.scoring.kind === 'levels') {
      if (d.level) {
        selection.level = d.level;
        reasons.push(`Level: ${levelLabel(d.level)} ("${d.levelPhrase}")`);
      } else if (d.premier) {
        // Fests at IITs / NITs (Shaastra, Tathva…) draw students from across India.
        selection.level = 'national';
        reasons.push(`No level written, but it was held at a premier institute ("${d.premier}"), so National level is assumed. Check with your SFA.`);
      } else {
        selection.level = 'college';
        reasons.push('No level mentioned, so College level is assumed. Change it if the event was zonal, state, national or international.');
      }
    }
    if (rule.scoring.kind === 'options') {
      const o = pickOption(rule, t, d);
      if (o.id) selection.optionId = o.id;
      if (o.why) (o.id ? reasons : warnings).push(o.why);
    }
    if (rule.scoring.kind === 'perHour') {
      if (d.hours) {
        selection.hours = d.hours;
        reasons.push(`Course duration: ${d.hours} hours`);
      } else {
        warnings.push(d.weeks
          ? `Course length shown as ${d.weeks} weeks, not hours. Enter the hours KTU counts for it.`
          : 'Course hours not found. Enter them to get points.');
      }
      warnings.push('Only courses on the University\'s approved list count. Check with your SFA.');
    }

    // Rule-specific checks.
    if (rule.needsPremierInstitute && rule.id === '2.5') {
      if (d.premier) reasons.push(`Held by a premier institute ("${d.premier}")`);
      else warnings.push('2.5 only counts events by IITs, IIITs, NITs, central universities, institutions of national importance or NIRF Top 100 institutes. None was found on this certificate.');
    }
    if (rule.id === '2.7' || rule.id === '2.8') reasons.push(`Premier institute found ("${d.premier}")`);
    if (rule.id === '2.9' || rule.id === '2.10') reasons.push('No IIT / NIT / IIIT or other premier institute found, so the KTU affiliated college rule applies.');
    if (rule.id === '2.20' && d.durationDays !== null) {
      if (d.durationDays < 14) warnings.push(`Duration looks like ${d.durationDays} days. Short-term internships need at least 2 weeks or 10 working days.`);
      else reasons.push(`Duration about ${d.durationDays} days (2 weeks minimum)`);
    }
    if (rule.id === '3.3') reasons.push(`Duration about ${d.durationDays} days (at least 3.5 months needed)`);
    if (rule.id === '3.17' && /job simulation|\bforage\b/.test(t)) {
      warnings.push('This is a virtual job simulation (e.g. Forage): a few hours of online tasks, not an internship. It only counts if KTU\'s approved skilling list includes it, which is unlikely.');
    }
    if (rule.id === '3.15' && !d.position) warnings.push('Taking part without winning is not listed for national hackathons. Ask your SFA if it counts under Group II.');

    if (opts.programmeStart && d.dates.length) {
      const latest = d.dates[d.dates.length - 1];
      if (latest < opts.programmeStart) {
        warnings.push(`The latest date on the certificate (${latest.toLocaleDateString('en-IN')}) is before your programme started. Activities from before you joined do not count.`);
      }
    }

    const points = pointsFor(rule, selection);
    const confidence = k.strongHits >= 2 ? 'high' : k.strongHits >= 1 ? 'medium' : 'low';
    candidates.push({ rule, score: k.score, confidence, reasons, warnings, selection, points });
  }

  candidates.sort((a, b) => b.score - a.score);
  return { detected: d, candidates: candidates.slice(0, 5) };
}
