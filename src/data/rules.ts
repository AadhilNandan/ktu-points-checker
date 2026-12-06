// Every rule from the KTU Activity Points Handbook, 2024 Scheme
// (B.Tech, B.Des, BBA & BCA). Page numbers refer to the printed page numbers
// in the handbook. If KTU revises the handbook, this is the only file to update.

export type GroupId = 1 | 2 | 3;
export type Level = 'college' | 'zonal' | 'state' | 'national' | 'international';

export const LEVELS: { id: Level; label: string; short: string }[] = [
  { id: 'college', label: 'College (Level 1)', short: 'College' },
  { id: 'zonal', label: 'Zonal (Level 2)', short: 'Zonal' },
  { id: 'state', label: 'State (Level 3)', short: 'State' },
  { id: 'national', label: 'National (Level 4)', short: 'National' },
  { id: 'international', label: 'International (Level 5)', short: 'International' },
];

export interface Option {
  id: string;
  label: string;
  points: number;
}

export type Scoring =
  | { kind: 'levels'; points: [number, number, number, number, number] }
  | { kind: 'fixed'; points: number; unit?: string }
  | { kind: 'options'; options: Option[] }
  | { kind: 'perHour'; pointsPerHour: number };

export interface Rule {
  id: string;
  /** Number printed in the handbook (most rules equal id). */
  sr: string;
  group: GroupId;
  head: string;
  title: string;
  detail?: string;
  evidence: string;
  scoring: Scoring;
  /** Key of the cap (maximum) this rule's points count towards. */
  cap: string;
  page: number;
  /** Phrases that suggest a certificate belongs here. Strong ones count triple. */
  strong: string[];
  weak?: string[];
  /** If set, this rule is the "winner" variant of the given participation rule. */
  winnerOf?: string;
  /** Matching hints the engine understands. */
  needsPremierInstitute?: boolean;
  affiliatedOnly?: boolean;
  teamEvent?: boolean;
  notes?: string[];
}

export interface Cap {
  key: string;
  label: string;
  max: number;
}

export const GROUP_INFO: Record<GroupId, { name: string; color: string; summary: string }> = {
  1: {
    name: 'Group I',
    color: 'g1',
    summary: 'Sports, arts, community service, NSS / NCC, life skills, union & clubs',
  },
  2: {
    name: 'Group II',
    color: 'g2',
    summary: 'Tech events, presentations, leadership, FOSS, internships, proficiency tests',
  },
  3: {
    name: 'Group III',
    color: 'g3',
    summary: 'Industry exposure, innovation, startups, patents, research, hackathons, skilling',
  },
};

/** Maximum points that count from each group (handbook: "Maximum Points Under this Category"). */
export const GROUP_MAX = 40;

export type StudentType = 'regular' | 'lateral' | 'pwd';
export const TARGETS: Record<StudentType, { label: string; total: number; perGroup: number }> = {
  regular: { label: 'Regular student', total: 120, perGroup: 40 },
  lateral: { label: 'B.Tech lateral entry', total: 90, perGroup: 30 },
  pwd: { label: 'PwD student', total: 60, perGroup: 20 },
};

export const CAPS: Cap[] = [
  // Group I
  { key: '1-events', label: 'Sports / Games / Arts events (1.1–1.3)', max: 40 },
  { key: '1.4', label: 'College magazine publication', max: 20 },
  { key: '1.5', label: 'Four-wheeler licence', max: 5 },
  { key: '1-community', label: 'Community service (1.6–1.7)', max: 10 },
  { key: '1.8', label: 'Blood donation', max: 10 },
  { key: '1.9', label: 'THRIVE project', max: 20 },
  { key: '1.10', label: 'Tree planting', max: 5 },
  { key: '1-nssncc', label: 'NSS / NCC (1.11–1.19)', max: 40 },
  { key: '1-life', label: 'Health, safety & life skills (1.20–1.21)', max: 10 },
  { key: '1.22', label: 'College union', max: 30 },
  { key: '1-clubs', label: 'Magazine board & hobby clubs (1.23–1.24)', max: 10 },
  // Group II
  { key: '2-fests', label: 'Tech fests & society competitions (2.1–2.4)', max: 40 },
  { key: '2.5', label: 'Conferences / workshops at premier institutes', max: 15 },
  { key: '2-presentations', label: 'Poster & paper presentations (2.6–2.10)', max: 40 },
  { key: '2.11', label: 'Professional society membership', max: 15 },
  { key: '2.12', label: 'Department association', max: 10 },
  { key: '2.13', label: 'Class representative', max: 10 },
  { key: '2.14', label: 'Industrial visit coordinator', max: 5 },
  { key: '2.15', label: 'Placement cell', max: 10 },
  { key: '2.16', label: 'IEDC cell', max: 10 },
  { key: '2.17', label: 'YIP coordinator', max: 10 },
  { key: '2.18', label: 'STRIDE (leadership)', max: 20 },
  { key: '2.19', label: 'ICFOSS / FOSS club', max: 20 },
  { key: '2.20', label: 'Short-term internship', max: 10 },
  { key: '2.21', label: 'English proficiency', max: 30 },
  { key: '2.22', label: 'Aptitude proficiency', max: 30 },
  // Group III
  { key: '3-industry', label: 'Industrial visit, best project & long internship (3.1–3.3)', max: 20 },
  { key: '3.4', label: 'LEAP – IIT Madras', max: 30 },
  { key: '3.5', label: 'YIP – Young Innovators Programme', max: 35 },
  { key: '3.6', label: 'STRIDE (innovation)', max: 35 },
  { key: '3.7', label: 'GDC AI Workforce Internship', max: 35 },
  { key: '3.8', label: 'ICFOSS FOSS solution', max: 25 },
  { key: '3-innovation', label: 'Innovation, entrepreneurship & IPR (3.9–3.13)', max: 40 },
  { key: '3.14', label: 'Research publications', max: 40 },
  { key: '3.15', label: 'National hackathons', max: 40 },
  { key: '3.16', label: 'International hackathons', max: 40 },
  { key: '3.17', label: 'Skilling certificates', max: 40 },
];

const EVENT_EVIDENCE =
  'Certificate issued by the hosting college, the University, the Dean (Student Affairs), the College Union Advisor, the staff-in-charge of the event, or a recognised professional body.';
const NSS_EVIDENCE = 'Certificate issued by the University / State NSS Cell or the NCC Directorate.';
const TECH_EVIDENCE =
  'Certificate issued by the organising institution, the staff-in-charge of the professional society chapter, the Dean (Student Affairs) or the College Union Advisor, verified by the SFA.';

export const RULES: Rule[] = [
  // ───────────────────────── GROUP I ─────────────────────────
  {
    id: '1.1', sr: '1.1', group: 1, head: 'Sports, Arts & Cultural Activities',
    title: 'Sports / Games / Arts – participation',
    evidence: EVENT_EVIDENCE,
    scoring: { kind: 'levels', points: [1, 5, 10, 20, 40] },
    cap: '1-events', page: 3,
    strong: ['sports', 'athletic', 'arts fest', 'arts festival', 'arts day', 'sports day', 'kalolsavam', 'kalotsavam', 'sports meet', 'tournament', 'cricket', 'football', 'volleyball', 'basketball', 'badminton', 'chess', 'kabaddi', 'athletics', 'dance', 'music competition', 'drama', 'painting', 'elocution', 'quiz', 'debate competition', 'mappilappattu', 'oppana', 'thiruvathira', 'cultural fest', 'cultural programme', 'games'],
    weak: ['participated', 'participation', 'competition', 'fest', 'meet', 'championship'],
    notes: ['Must be a KTU organised or KTU approved event.'],
  },
  {
    id: '1.2', sr: '1.2', group: 1, head: 'Sports, Arts & Cultural Activities',
    title: 'Sports / Games / Arts – winner (1st, 2nd or 3rd), single event',
    evidence: EVENT_EVIDENCE,
    scoring: { kind: 'levels', points: [5, 10, 20, 40, 40] },
    cap: '1-events', page: 3, winnerOf: '1.1',
    strong: [], weak: [],
    notes: ['Must be a KTU organised or KTU approved event.', 'Only winning points are given, not participation as well.'],
  },
  {
    id: '1.3', sr: '1.3', group: 1, head: 'Sports, Arts & Cultural Activities',
    title: 'Sports / Games / Arts – winner (1st, 2nd or 3rd), group event',
    evidence: EVENT_EVIDENCE,
    scoring: { kind: 'levels', points: [3, 5, 15, 30, 40] },
    cap: '1-events', page: 3, winnerOf: '1.1', teamEvent: true,
    strong: [], weak: [],
    notes: ['Must be a KTU organised or KTU approved event.', 'Only winning points are given, not participation as well.'],
  },
  {
    id: '1.4', sr: '1.4', group: 1, head: 'Sports, Arts & Cultural Activities',
    title: 'Publication in the college magazine',
    detail: 'Articles, essays, poems, technical notes or creative writing published in the officially released college magazine, approved by the Editorial Board / Staff Advisor.',
    evidence: 'Copy of the publication or a certificate from the Editorial Committee.',
    scoring: { kind: 'fixed', points: 5, unit: 'per magazine' },
    cap: '1.4', page: 3,
    strong: ['college magazine', 'published in the magazine', 'magazine article', 'editorial committee', 'editorial board'],
    weak: ['magazine', 'poem', 'article', 'essay'],
    notes: ['At most 5 points per magazine published in an academic year.'],
  },
  {
    id: '1.5', sr: '1.5', group: 1, head: 'Sports, Arts & Cultural Activities',
    title: 'Four-wheeler driving licence',
    evidence: 'Copy of the driving licence clearly showing the issue date.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '1.5', page: 3,
    strong: ['driving licence', 'driving license', 'motor vehicles department', 'lmv', 'transport department', 'union of india driving'],
    weak: ['licence', 'license', 'vehicle'],
    notes: ['The licence must be obtained during your programme.'],
  },
  {
    id: '1.6', sr: '1.6', group: 1, head: 'Community Outreach & Social Initiatives',
    title: 'Community service & allied activities (two days)',
    detail: 'Special volunteer service in pandemics and natural disasters (floods, droughts, epidemics) or relief operations, including collecting funds or materials for relief camps.',
    evidence: 'Certificate from the NSS Programme Officer, the faculty coordinator of the activity, or authorised officials of Government departments, local bodies or NGOs involved.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '1-community', page: 4,
    strong: ['community service', 'relief camp', 'flood relief', 'disaster relief', 'relief operation', 'volunteer service', 'pandemic', 'covid', 'relief work', 'rescue'],
    weak: ['volunteer', 'social service', 'community', 'relief', 'camp'],
  },
  {
    id: '1.7', sr: '1.7', group: 1, head: 'Community Outreach & Social Initiatives',
    title: 'Community service & allied activities (up to one week)',
    detail: 'Special volunteer service in pandemics and natural disasters (floods, droughts, epidemics) or relief operations, including collecting funds or materials for relief camps.',
    evidence: 'Certificate from the NSS Programme Officer, the faculty coordinator of the activity, or authorised officials of Government departments, local bodies or NGOs involved.',
    scoring: { kind: 'fixed', points: 10 },
    cap: '1-community', page: 4,
    strong: ['seven days', '7 days', 'one week', 'week long'],
    weak: [],
    notes: ['Pick this instead of 1.6 when the service lasted around a week.'],
  },
  {
    id: '1.8', sr: '1.8', group: 1, head: 'Community Outreach & Social Initiatives',
    title: 'Blood donation',
    evidence: 'Certificate from a Government blood bank, medical college blood bank, district hospital blood bank or any hospital licensed by the State Blood Transfusion Council, recommended by the NSS Programme Officer or University NSS Cell.',
    scoring: { kind: 'fixed', points: 5, unit: 'per donation' },
    cap: '1.8', page: 4,
    strong: ['blood donation', 'blood donor', 'donated blood', 'blood bank', 'voluntary blood'],
    weak: ['blood', 'donor'],
  },
  {
    id: '1.9', sr: '1.9', group: 1, head: 'Community Outreach & Social Initiatives',
    title: 'THRIVE project',
    detail: 'Tribal Higher Education and Interactive Venture for Excellence project of the Government, minimum 5 days in a semester.',
    evidence: 'Certificate from the NSS Programme Officer or University NSS Cell.',
    scoring: { kind: 'fixed', points: 10, unit: 'per semester' },
    cap: '1.9', page: 4,
    strong: ['thrive', 'tribal higher education'],
    weak: ['tribal'],
  },
  {
    id: '1.10', sr: '1.10', group: 1, head: 'Community Outreach & Social Initiatives',
    title: 'Tree planting',
    evidence: 'Tree geo-tagging certificate issued by the University NSS Cell.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '1.10', page: 4,
    strong: ['tree planting', 'geo-tag', 'geotag', 'geo tagging', 'sapling'],
    weak: ['tree', 'plant'],
  },
  {
    id: '1.11', sr: '1.11', group: 1, head: 'NSS / NCC',
    title: 'NSS volunteer – two years completed',
    detail: 'Successfully completed two years of volunteership as per the NSS Manual.',
    evidence: 'NSS volunteership certificate issued by the University NSS Cell.',
    scoring: { kind: 'fixed', points: 30 },
    cap: '1-nssncc', page: 4,
    strong: ['nss volunteer', 'two years', '2 years', 'volunteership', '240 hours'],
    weak: ['nss'],
  },
  {
    id: '1.12', sr: '1.12', group: 1, head: 'NSS / NCC',
    title: 'University level leadership camp (100 hours)',
    evidence: 'Certificate issued by the University NSS Cell.',
    scoring: { kind: 'fixed', points: 20 },
    cap: '1-nssncc', page: 5,
    strong: ['leadership camp', '100 hours'],
    weak: ['camp', 'leadership'],
  },
  {
    id: '1.13', sr: '1.13', group: 1, head: 'NSS / NCC',
    title: 'Winner – state NSS festival / meet / competition (1st or 2nd)',
    evidence: NSS_EVIDENCE,
    scoring: { kind: 'fixed', points: 15 },
    cap: '1-nssncc', page: 5,
    strong: ['nss festival', 'state nss meet', 'nss competition'],
    weak: [],
  },
  {
    id: '1.14', sr: '1.14', group: 1, head: 'NSS / NCC',
    title: 'Special service certificate / appreciation',
    detail: 'Issued by the State Government, the State NSS Cell or the NCC Directorate for exceptional NSS / NCC activities.',
    evidence: NSS_EVIDENCE,
    scoring: { kind: 'fixed', points: 15 },
    cap: '1-nssncc', page: 5,
    strong: ['special service', 'certificate of appreciation', 'appreciation certificate', 'exceptional service'],
    weak: ['appreciation'],
  },
  {
    id: '1.15', sr: '1.15', group: 1, head: 'NSS / NCC',
    title: 'State or national NSS / NCC award',
    evidence: NSS_EVIDENCE,
    scoring: { kind: 'options', options: [
      { id: 'state', label: 'State award', points: 15 },
      { id: 'national', label: 'National level award', points: 25 },
    ] },
    cap: '1-nssncc', page: 5,
    strong: ['nss award', 'ncc award', 'best volunteer', 'best cadet', 'state award', 'national award'],
    weak: ['award'],
  },
  {
    id: '1.16', sr: '1.16', group: 1, head: 'NSS / NCC',
    title: 'Approved national camp (NIC / NYF / Pre-RDC)',
    evidence: NSS_EVIDENCE,
    scoring: { kind: 'fixed', points: 15 },
    cap: '1-nssncc', page: 5,
    strong: ['national integration camp', 'nic', 'national youth festival', 'nyf', 'pre-rdc', 'pre rdc'],
    weak: ['national camp'],
  },
  {
    id: '1.17', sr: '1.17', group: 1, head: 'NSS / NCC',
    title: 'Ten-day volunteer service (50 hours) in an official State programme',
    detail: 'Or special projects initiated by the State Government / State NSS / NCC Directorate.',
    evidence: NSS_EVIDENCE,
    scoring: { kind: 'fixed', points: 15 },
    cap: '1-nssncc', page: 5,
    strong: ['ten days', '10 days', '50 hours', 'special camp'],
    weak: ['volunteer service'],
  },
  {
    id: '1.18', sr: '1.18', group: 1, head: 'NSS / NCC',
    title: 'Republic Day Camp / Independence Day Camp, or approved international event',
    evidence: NSS_EVIDENCE,
    scoring: { kind: 'fixed', points: 25 },
    cap: '1-nssncc', page: 5,
    strong: ['republic day camp', 'rdc', 'independence day camp', 'idc', 'republic day parade'],
    weak: [],
  },
  {
    id: '1.19', sr: '1.19', group: 1, head: 'NSS / NCC',
    title: 'NCC certificates',
    evidence: 'Certificate issued by the University / NCC Directorate.',
    scoring: { kind: 'options', options: [
      { id: 'b', label: 'NCC "B" Certificate', points: 20 },
      { id: 'c', label: 'NCC "C" Certificate', points: 30 },
      { id: 'year', label: 'One year NCC + minimum parade attendance', points: 10 },
    ] },
    cap: '1-nssncc', page: 5,
    strong: ['national cadet corps', 'ncc', 'cadet', 'b certificate', 'c certificate'],
    weak: ['parade'],
  },
  {
    id: '1.20', sr: '1.20', group: 1, head: 'Health, Safety & Essential Life Skills',
    title: 'Emergency response, first aid, CPR or fire safety training',
    detail: 'Minimum half-day certified training (Emergency Response, First Aid, CPR, Basic Life Support or Fire Safety), organised at the college and conducted by Government organisations, approved training agencies, Fire & Rescue Services or registered hospitals.',
    evidence: 'Certificate issued by the Government organisation, Fire & Rescue Services, approved training agency or registered hospital. If unavailable, a certificate signed by the faculty coordinator or NSS Programme Officer may be accepted.',
    scoring: { kind: 'fixed', points: 5, unit: 'per training' },
    cap: '1-life', page: 6,
    strong: ['first aid', 'cpr', 'basic life support', 'bls', 'fire safety', 'fire and rescue', 'fire & rescue', 'emergency response', 'disaster management training'],
    weak: ['safety', 'training'],
  },
  {
    id: '1.21', sr: '1.21', group: 1, head: 'Health, Safety & Essential Life Skills',
    title: 'Basic swimming',
    evidence: 'Certificate from Panchayat / Municipality swimming instructors, Kerala State Sports Council coaches or registered swimming academies; otherwise from the institution\'s Physical Education Department after a formal proficiency test.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '1-life', page: 6,
    strong: ['swimming', 'swim'],
    weak: [],
  },
  {
    id: '1.22', sr: '1.22', group: 1, head: 'Union / Club Activities',
    title: 'College union member',
    evidence: 'Certificate issued by the College Union Advisor / Dean-Academics (KTU).',
    scoring: { kind: 'options', options: [
      { id: 'cob', label: 'College union office bearer', points: 20 },
      { id: 'cec', label: 'College union executive committee member (not office bearer)', points: 15 },
      { id: 'uob', label: 'University union office bearer', points: 30 },
      { id: 'umem', label: 'University union member (not office bearer)', points: 25 },
    ] },
    cap: '1.22', page: 7,
    strong: ['college union', 'university union', 'chairman', 'chairperson', 'general secretary', 'arts club secretary', 'magazine editor', 'union councillor', 'uuc'],
    weak: ['union', 'secretary'],
  },
  {
    id: '1.23', sr: '1.23', group: 1, head: 'Union / Club Activities',
    title: 'College magazine editorial board (other than the editor)',
    evidence: 'Certificate from the staff in charge of the Editorial Committee or the College Union Advisor.',
    scoring: { kind: 'fixed', points: 5, unit: 'per academic year' },
    cap: '1-clubs', page: 7,
    strong: ['editorial board member', 'student editorial board', 'sub editor', 'sub-editor'],
    weak: ['editorial'],
    notes: ['Given to at most 8 students per academic year.'],
  },
  {
    id: '1.24', sr: '1.24', group: 1, head: 'Union / Club Activities',
    title: 'Hobby club executive committee member / convenor',
    detail: 'Hobby clubs under the College Union: photography, film, music, dance, literary, debate, coding, nature club, etc.',
    evidence: 'Certificate from the staff in charge of the club and the College Union Advisor.',
    scoring: { kind: 'fixed', points: 5, unit: 'per academic year' },
    cap: '1-clubs', page: 7,
    strong: ['photography club', 'film club', 'music club', 'dance club', 'literary club', 'debate club', 'coding club', 'nature club', 'hobby club'],
    weak: ['club', 'executive committee', 'convenor', 'convener'],
  },

  // ───────────────────────── GROUP II ─────────────────────────
  {
    id: '2.1', sr: '2.1', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Tech fest – participation (organised or approved by KTU)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'levels', points: [2, 5, 10, 20, 30] },
    cap: '2-fests', page: 8,
    strong: ['tech fest', 'techfest', 'technical fest', 'tech-fest', 'technical festival', 'coding competition', 'hackathon', 'ideathon', 'project expo', 'project exhibition', 'robotics', 'technical event', 'technical competition', 'coding', 'idea pitching', 'pitching competition', 'idea submission', 'hacks', 'shaastra', 'shastra', 'tathva', 'dhishna', 'drishti', 'techkriti', 'mood indigo'],
    weak: ['participated', 'participation', 'competition', 'event', 'fest', 'technical', 'challenge', 'finals'],
  },
  {
    id: '2.2', sr: '2.2', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Tech fest – winner (organised or approved by KTU)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'levels', points: [5, 10, 20, 40, 40] },
    cap: '2-fests', page: 8, winnerOf: '2.1',
    strong: [], weak: [],
    notes: ['Only winning points are given, not participation as well.'],
  },
  {
    id: '2.3', sr: '2.3', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Professional society competition – participation (IEEE, IET, ASME, SAE, etc.)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'levels', points: [2, 5, 10, 15, 20] },
    cap: '2-fests', page: 8,
    strong: ['ieee', 'iet', 'asme', 'sae', 'acm', 'isa', 'asce', 'iste', 'csi', 'iei', 'institution of engineers', 'student branch', 'indian society for technical education', 'computer society of india'],
    weak: ['society', 'chapter'],
  },
  {
    id: '2.4', sr: '2.4', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Professional society competition – winner (1st, 2nd or 3rd)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'levels', points: [3, 7, 15, 25, 35] },
    cap: '2-fests', page: 8, winnerOf: '2.3',
    strong: [], weak: [],
    notes: ['Only winning points are given, not participation as well.'],
  },
  {
    id: '2.5', sr: '2.5', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Conference / seminar / webinar / workshop / STTP at a premier institute',
    detail: 'Full-time events conducted by IITs, IIITs, NITs, Central Universities, Institutions of National Importance or NIRF Top 100 institutes. Events held as part of college fests (e.g. Ragam) do not count.',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'fixed', points: 5, unit: 'per event' },
    cap: '2.5', page: 8, needsPremierInstitute: true,
    strong: ['workshop', 'webinar', 'seminar', 'conference', 'sttp', 'short term training', 'faculty development', 'bootcamp', 'boot camp'],
    weak: ['attended', 'training programme'],
  },
  {
    id: '2.6', sr: '2.6', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Poster presentation – participation (KTU or premier institute)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'fixed', points: 5, unit: 'per event' },
    cap: '2-presentations', page: 8,
    strong: ['poster presentation', 'poster'],
    weak: [],
  },
  {
    id: '2.7', sr: '2.7', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Paper presentation – participation (KTU or premier institute)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'fixed', points: 10, unit: 'per event' },
    cap: '2-presentations', page: 9, needsPremierInstitute: true,
    strong: ['paper presentation', 'presented a paper', 'presented the paper', 'paper titled', 'paper entitled'],
    weak: ['paper', 'presented'],
  },
  {
    id: '2.8', sr: '2.8', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Paper presentation – winner (KTU or premier institute)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'options', options: [
      { id: '1', label: 'First prize', points: 20 },
      { id: '23', label: 'Second or third prize', points: 15 },
    ] },
    cap: '2-presentations', page: 9, winnerOf: '2.7', needsPremierInstitute: true,
    strong: [], weak: [],
  },
  {
    id: '2.9', sr: '2.9', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Paper presentation – participation (KTU affiliated college)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'fixed', points: 5, unit: 'per event' },
    cap: '2-presentations', page: 9, affiliatedOnly: true,
    strong: ['paper presentation', 'presented a paper', 'presented the paper', 'paper titled', 'paper entitled'],
    weak: ['paper', 'presented'],
  },
  {
    id: '2.10', sr: '2.10', group: 2, head: 'Technical Events, Competitions & Academic Presentations',
    title: 'Paper presentation – winner (KTU affiliated college)',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'options', options: [
      { id: '1', label: 'First prize', points: 10 },
      { id: '23', label: 'Second or third prize', points: 7 },
    ] },
    cap: '2-presentations', page: 9, winnerOf: '2.9', affiliatedOnly: true,
    strong: [], weak: [],
  },
  {
    id: '2.11', sr: '2.11', group: 2, head: 'Leadership & Management',
    title: 'Student professional society membership (minimum 2 academic years)',
    detail: 'IEEE, IET, ASME, SAE, ACM, ASCE, ISA, etc.',
    evidence: TECH_EVIDENCE,
    scoring: { kind: 'options', options: [
      { id: 'member', label: 'Member', points: 5 },
      { id: 'exec', label: 'Executive committee member', points: 10 },
      { id: 'lead', label: 'Student secretary / chapter lead / chair', points: 15 },
      { id: 'coord', label: 'Student coordinator for an event (per event)', points: 5 },
    ] },
    cap: '2.11', page: 9,
    strong: ['membership', 'member of ieee', 'student member', 'chapter chair', 'student branch chair', 'branch counselor', 'execom', 'chapter lead'],
    weak: ['member', 'chapter'],
  },
  {
    id: '2.12', sr: '2.12', group: 2, head: 'Leadership & Management',
    title: 'Department student association',
    evidence: 'Certificate from the HOD.',
    scoring: { kind: 'options', options: [
      { id: 'exec', label: 'Executive committee member / office bearer (per academic year)', points: 5 },
      { id: 'coord', label: 'Student coordinator for an event (per event)', points: 5 },
    ] },
    cap: '2.12', page: 9,
    strong: ['department association', 'students association', 'student association', 'association of', 'head of the department'],
    weak: ['association', 'hod'],
  },
  {
    id: '2.13', sr: '2.13', group: 2, head: 'Leadership & Management',
    title: 'Class representative',
    evidence: 'Certificate from the SFA.',
    scoring: { kind: 'fixed', points: 5, unit: 'per academic year' },
    cap: '2.13', page: 9,
    strong: ['class representative', 'class rep'],
    weak: ['representative'],
    notes: ['One class representative per class.'],
  },
  {
    id: '2.14', sr: '2.14', group: 2, head: 'Leadership & Management',
    title: 'Industrial visit coordinator (minimum 6 days)',
    evidence: 'Certificate from the SFA.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '2.14', page: 9,
    strong: ['industrial visit coordinator', 'iv coordinator', 'tour coordinator'],
    weak: [],
    notes: ['At most 2 coordinators per class.'],
  },
  {
    id: '2.15', sr: '2.15', group: 2, head: 'Leadership & Management',
    title: 'Placement cell (minimum one academic year)',
    evidence: 'Certificate from the staff-in-charge of the CGPU.',
    scoring: { kind: 'options', options: [
      { id: 'exec', label: 'Executive committee member (one student per class)', points: 5 },
      { id: 'coord', label: 'Coordinator / convenor (max 2, at least one female)', points: 10 },
    ] },
    cap: '2.15', page: 10,
    strong: ['placement cell', 'cgpu', 'career guidance', 'training and placement', 'placement coordinator'],
    weak: ['placement'],
  },
  {
    id: '2.16', sr: '2.16', group: 2, head: 'Leadership & Management',
    title: 'IEDC cell (minimum one academic year)',
    evidence: 'Certificate from the staff-in-charge of the IEDC Cell.',
    scoring: { kind: 'options', options: [
      { id: 'exec', label: 'Executive committee member / office bearer (per academic year)', points: 5 },
      { id: 'coord', label: 'Student coordinator for an event (per event)', points: 5 },
    ] },
    cap: '2.16', page: 10,
    strong: ['iedc', 'innovation and entrepreneurship development', 'entrepreneurship development cell'],
    weak: ['entrepreneurship'],
  },
  {
    id: '2.17', sr: '2.17', group: 2, head: 'Leadership & Management',
    title: 'YIP (Young Innovators Programme, K-DISC) student coordinator',
    evidence: 'Certificate from K-DISC or authorised YIP officials.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '2.17', page: 10,
    strong: ['yip coordinator', 'young innovators programme coordinator', 'campus coordinator'],
    weak: [],
  },
  {
    id: '2.18', sr: '2.18', group: 2, head: 'Leadership & Management',
    title: 'STRIDE – Social Technology & Research for Inclusive Design Excellence (K-DISC)',
    evidence: 'Certificate from K-DISC or authorised STRIDE officials.',
    scoring: { kind: 'options', options: [
      { id: 'vol', label: 'Certified volunteer (1-year volunteer service)', points: 5 },
      { id: 'mem', label: 'STRIDE membership', points: 5 },
      { id: 'lead', label: 'Leadership team (campus leadership / main team core)', points: 10 },
      { id: 'l1', label: 'High impact project team – L1', points: 10 },
      { id: 'l2', label: 'High impact project team – L2', points: 15 },
      { id: 'l5', label: 'High impact project team – L5', points: 20 },
    ] },
    cap: '2.18', page: 10,
    strong: ['stride volunteer', 'stride member', 'stride campus', 'campus leadership team'],
    weak: [],
  },
  {
    id: '2.19', sr: '2.19', group: 2, head: 'FOSS Activities & Open-Source Contributions',
    title: 'ICFOSS / FOSS club activities',
    evidence: 'Certificate from ICFOSS, event organisers approved by ICFOSS, or the faculty-in-charge of the FOSS club.',
    scoring: { kind: 'options', options: [
      { id: 'member', label: 'FOSS club member (at least 2 club activities)', points: 5 },
      { id: 'lead', label: 'FOSS club student lead / coordinator / ambassador', points: 10 },
      { id: 'workshop', label: 'ICFOSS approved workshop / bootcamp (min 2 days)', points: 5 },
      { id: 'hack', label: 'ICFOSS hackathon / FOSS event', points: 5 },
      { id: 'contrib', label: 'Open-source contribution validated by ICFOSS', points: 10 },
      { id: 'intern', label: 'FOSS project / internship at ICFOSS (min 15 days)', points: 10 },
    ] },
    cap: '2.19', page: 11,
    strong: ['icfoss', 'foss', 'free and open source', 'open source', 'open-source', 'fossmeet', 'wikipedia', 'openstreetmap'],
    weak: ['github', 'gitlab', 'linux'],
  },
  {
    id: '2.20', sr: '2.20', group: 2, head: 'Short-Term Internship',
    title: 'Short-term internship / clinical exposure training (minimum 2 weeks or 10 working days)',
    evidence: 'Certificate from the organisation, company or institution where you did the internship or clinical exposure.',
    scoring: { kind: 'fixed', points: 10 },
    cap: '2.20', page: 11,
    strong: ['internship', 'intern', 'clinical exposure', 'in-plant training', 'inplant training', 'industrial training'],
    weak: ['trainee', 'training'],
  },
  {
    id: '2.21', sr: '2.21', group: 2, head: 'Standardised Tests & Proficiency Certifications',
    title: 'English proficiency certification',
    evidence: 'Original score report or downloadable digital scorecard from the testing authority. Only tests taken during your programme count.',
    scoring: { kind: 'options', options: [
      { id: 'toefl30', label: 'TOEFL iBT 105 or more', points: 30 },
      { id: 'toefl25', label: 'TOEFL iBT 95–104', points: 25 },
      { id: 'toefl20', label: 'TOEFL iBT 80–94', points: 20 },
      { id: 'ielts30', label: 'IELTS Academic band 7.5 or more', points: 30 },
      { id: 'ielts25', label: 'IELTS Academic band 7.0', points: 25 },
      { id: 'ielts20', label: 'IELTS Academic band 6.5', points: 20 },
      { id: 'pte30', label: 'PTE Academic 76 or more', points: 30 },
      { id: 'pte25', label: 'PTE Academic 65–75', points: 25 },
      { id: 'pte20', label: 'PTE Academic 58–64', points: 20 },
      { id: 'bech', label: 'Cambridge BEC Higher (C1)', points: 25 },
      { id: 'becv', label: 'Cambridge BEC Vantage (B2)', points: 20 },
      { id: 'becp', label: 'Cambridge BEC Preliminary (B1)', points: 15 },
    ] },
    cap: '2.21', page: 11,
    strong: ['toefl', 'ielts', 'pte academic', 'pearson test of english', 'business english certificate', 'cambridge english', 'bec higher', 'bec vantage', 'bec preliminary'],
    weak: ['english', 'band score', 'listening', 'reading', 'writing', 'speaking'],
    notes: ['Scores below the lowest band listed earn no points.'],
  },
  {
    id: '2.22', sr: '2.22', group: 2, head: 'Standardised Tests & Proficiency Certifications',
    title: 'Aptitude proficiency certification (GRE, GATE, CAT, GMAT)',
    evidence: 'Official scorecard with the score, percentile, test date and candidate details.',
    scoring: { kind: 'options', options: [
      { id: 'gre30', label: 'GRE 320 or more', points: 30 },
      { id: 'gre25', label: 'GRE 310–319', points: 25 },
      { id: 'gre20', label: 'GRE 300–309', points: 20 },
      { id: 'gate30', label: 'GATE AIR within top 5000', points: 30 },
      { id: 'gate25', label: 'GATE AIR 5001–15000', points: 25 },
      { id: 'gate20', label: 'GATE qualified (valid GATE score)', points: 20 },
      { id: 'cat30', label: 'CAT 95 percentile or more', points: 30 },
      { id: 'cat25', label: 'CAT 90–94 percentile', points: 25 },
      { id: 'cat20', label: 'CAT 85–89 percentile', points: 20 },
      { id: 'gmat30', label: 'GMAT 700 or more', points: 30 },
      { id: 'gmat25', label: 'GMAT 650–699', points: 25 },
      { id: 'gmat20', label: 'GMAT 600–649', points: 20 },
    ] },
    cap: '2.22', page: 12,
    strong: ['gate', 'graduate aptitude test', 'gre', 'graduate record examination', 'common admission test', 'gmat', 'graduate management admission', 'all india rank', 'iim', 'cat percentile'],
    weak: ['scorecard', 'score card', 'percentile', 'qualified'],
  },

  // ───────────────────────── GROUP III ─────────────────────────
  {
    id: '3.1', sr: '3.1', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'Industrial visit / industrial training report (S5 or S6)',
    detail: 'A report based on visits to at least four industries relevant to your branch, with observations, processes studied, learning outcomes and photographs.',
    evidence: 'Report certified by the faculty coordinators who accompanied the visit and by the SFA, confirming visits to at least four relevant industries.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '3-industry', page: 13,
    strong: ['industrial visit', 'industry visit', 'industrial tour', 'visit report'],
    weak: ['visit', 'industries'],
  },
  {
    id: '3.2', sr: '3.2', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'Best mini project / best project / best seminar (from each class)',
    evidence: 'Certificate from the coordinator of the project / seminar evaluation committee and the SFA, approved by the HoD, stating you were selected for the award.',
    scoring: { kind: 'fixed', points: 5 },
    cap: '3-industry', page: 13,
    strong: ['best mini project', 'best project', 'best seminar'],
    weak: ['mini project', 'seminar'],
    notes: ['Only for classes of at least 30 students.'],
  },
  {
    id: '3.3', sr: '3.3', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'Long-term internship (minimum 3.5 months, as per KTU guidelines)',
    evidence: 'Internship completion certificate showing start and end dates (minimum 3.5 months).',
    scoring: { kind: 'fixed', points: 15 },
    cap: '3-industry', page: 14,
    strong: ['long term internship', 'long-term internship', 'six month internship', '6 month internship', '4 months', 'four months'],
    weak: [],
  },
  {
    id: '3.4', sr: '3.4', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'LEAP – IIT Madras Incubation Cell skill development bootcamps',
    evidence: 'Official LEAP certificate from the IIT Madras Incubation Cell or its certified training partners, or a project completion letter from the LEAP mentor / IITMIC.',
    scoring: { kind: 'options', options: [
      { id: 'boot', label: 'LEAP bootcamps completed (LPB01 & LPB02)', points: 10 },
      { id: 'course', label: 'LEAP course completed (LP1XX / LP2XX / LP3XX), per course', points: 15 },
      { id: 'project', label: 'LEAP project / prototype completed', points: 20 },
    ] },
    cap: '3.4', page: 14,
    strong: ['leap', 'iit madras incubation', 'iitmic', 'lpb01', 'lpb02'],
    weak: [],
  },
  {
    id: '3.5', sr: '3.5', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'YIP – Young Innovators Programme (K-DISC)',
    evidence: 'Certificate from K-DISC by the authorised YIP officials.',
    scoring: { kind: 'options', options: [
      { id: 'idea', label: 'Idea submitted (accepted in the YIP portal)', points: 5 },
      { id: 'prelim', label: 'Preliminary winner (shortlisted for district round)', points: 10 },
      { id: 'district', label: 'District level winner / finalist', points: 20 },
      { id: 'state', label: 'State level winner', points: 35 },
    ] },
    cap: '3.5', page: 14,
    strong: ['young innovators programme', 'young innovators program', 'yip', 'k-disc', 'kdisc', 'kerala development and innovation strategic council'],
    weak: [],
  },
  {
    id: '3.6', sr: '3.6', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'STRIDE – innovation track (K-DISC)',
    evidence: 'Certificate from K-DISC or authorised STRIDE officials.',
    scoring: { kind: 'options', options: [
      { id: 'idea', label: 'Idea submitted (phase 1 completed)', points: 5 },
      { id: 'top100', label: 'Top 100+ teams (selected to phase 2)', points: 10 },
      { id: 'top30', label: 'Top 30+ teams (state finalists, phase 3)', points: 20 },
      { id: 'state', label: 'State level winner', points: 35 },
    ] },
    cap: '3.6', page: 14,
    strong: ['stride', 'social technology', 'inclusive design excellence'],
    weak: [],
  },
  {
    id: '3.7', sr: '3.7', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'GDC AI Workforce Internship Program',
    evidence: 'Certificate from AICTE, the official programme executor or the National Health Mission (NHM).',
    scoring: { kind: 'options', options: [
      { id: 'test', label: 'AI grading test completed', points: 5 },
      { id: 'track', label: 'Learning track completed', points: 15 },
      { id: 'fellow', label: 'Fellowship track coursework completed', points: 25 },
      { id: 'intern', label: '6-month internship completed (GDC Fellow)', points: 35 },
    ] },
    cap: '3.7', page: 14,
    strong: ['gdc', 'ai workforce', 'gdc fellow', 'national health mission'],
    weak: ['aicte'],
  },
  {
    id: '3.8', sr: '3.8', group: 3, head: 'Industry Exposure, Academic Projects & Internships',
    title: 'ICFOSS – working FOSS-based solution or innovation certified by ICFOSS',
    evidence: 'Certificate issued by ICFOSS.',
    scoring: { kind: 'fixed', points: 25 },
    cap: '3.8', page: 14,
    strong: ['foss based solution', 'foss-based solution', 'certified by icfoss'],
    weak: [],
  },
  {
    id: '3.9', sr: '3.9', group: 3, head: 'Innovation, Entrepreneurship & IPR',
    title: 'Start-up company (legally registered)',
    detail: 'Registered under MSME, DPIIT, ROC, Kerala Startup Mission or any recognised Government body.',
    evidence: 'Documentary evidence issued by the competent authority.',
    scoring: { kind: 'fixed', points: 30 },
    cap: '3-innovation', page: 15,
    strong: ['certificate of incorporation', 'udyam registration', 'msme', 'dpiit', 'startup india', 'kerala startup mission', 'ksum', 'registrar of companies', 'private limited', 'llp'],
    weak: ['startup', 'start-up', 'incorporated'],
  },
  {
    id: '3.10', sr: '3.10', group: 3, head: 'Innovation, Entrepreneurship & IPR',
    title: 'Patent',
    evidence: 'Documentary evidence issued by the competent authority.',
    scoring: { kind: 'options', options: [
      { id: 'filed', label: 'Patent filed (application with IPO / WIPO)', points: 20 },
      { id: 'published', label: 'Patent published in the patent journal', points: 30 },
      { id: 'granted', label: 'Patent granted', points: 40 },
      { id: 'licensed', label: 'Technology licensed to industry / user', points: 40 },
    ] },
    cap: '3-innovation', page: 15,
    strong: ['patent', 'controller general of patents', 'intellectual property india', 'wipo', 'patent journal', 'application number'],
    weak: ['invention', 'inventor'],
  },
  {
    id: '3.11', sr: '3.11', group: 3, head: 'Innovation, Entrepreneurship & IPR',
    title: 'Prototype development & testing',
    detail: 'A functional working model (hardware or software) of an innovative idea, built, tested and validated by the Innovation Cell or approved Government agencies.',
    evidence: 'Prototype validation certificate or letter issued by Government-approved innovation agencies.',
    scoring: { kind: 'fixed', points: 40 },
    cap: '3-innovation', page: 15,
    strong: ['prototype validation', 'prototype', 'proof of concept'],
    weak: ['working model', 'validated'],
  },
  {
    id: '3.11b', sr: '3.11 (b)', group: 3, head: 'Innovation, Entrepreneurship & IPR',
    title: 'Innovative technology adopted by industry',
    detail: 'Hardware, software or system solutions developed by you that a reputed industry or organisation formally adopted, implemented or used.',
    evidence: 'Official adoption letter, certificate, MoU or implementation report from the industry or organisation.',
    scoring: { kind: 'fixed', points: 40 },
    cap: '3-innovation', page: 15,
    strong: ['adopted by', 'implemented in', 'adoption letter', 'memorandum of understanding', 'mou'],
    weak: ['implementation'],
  },
  {
    id: '3.12', sr: '3.12', group: 3, head: 'Innovation, Entrepreneurship & IPR',
    title: 'Venture capital / angel funding for a student-developed product or idea',
    evidence: 'Funding agreement, sanction letter or investment confirmation from the investor or funding body.',
    scoring: { kind: 'fixed', points: 40 },
    cap: '3-innovation', page: 16,
    strong: ['venture capital', 'angel investment', 'angel investor', 'seed fund', 'seed funding', 'sanction letter', 'grant sanctioned'],
    weak: ['funding', 'investment'],
  },
  {
    id: '3.13', sr: '3.13', group: 3, head: 'Innovation, Entrepreneurship & IPR',
    title: 'Societal innovation',
    detail: 'Solutions that address community needs, implemented through IEDC, local bodies or approved Government agencies, with measurable impact.',
    evidence: 'Validation letter from IEDC, local bodies, Government departments, NGOs or approved agencies confirming implementation and measurable social impact.',
    scoring: { kind: 'fixed', points: 40 },
    cap: '3-innovation', page: 16,
    strong: ['social impact', 'societal innovation', 'implemented by the panchayat', 'community impact'],
    weak: ['panchayat', 'local body'],
  },
  {
    id: '3.14', sr: '3.14', group: 3, head: 'Research Publications & Scholarly Output',
    title: 'Research publication in a reputed journal',
    evidence: 'Paper copy or acceptance letter from the editor / editorial office.',
    scoring: { kind: 'options', options: [
      { id: 'q12', label: 'SCI / SCIE / Scopus Q1–Q2 journal', points: 40 },
      { id: 'q34', label: 'SCI / SCIE / Scopus Q3–Q4 journal', points: 25 },
    ] },
    cap: '3.14', page: 16,
    strong: ['journal', 'scopus', 'sci indexed', 'scie', 'web of science', 'acceptance letter', 'issn', 'doi', 'elsevier', 'springer'],
    weak: ['volume', 'published', 'publication', 'manuscript'],
    notes: ['Only SCI / SCIE / Scopus indexed journals count. Conference papers go under paper presentation (2.7 / 2.9).'],
  },
  {
    id: '3.15', sr: '3.15', group: 3, head: 'National & International Hackathons',
    title: 'National hackathon – winner',
    detail: 'E.g. Smart India Hackathon (SIH), KAVACH, hackathons by the Ministry of Education, MHA, AICTE or other Central Government departments and national missions.',
    evidence: 'Certificate issued by the hackathon organising authority.',
    scoring: { kind: 'options', options: [
      { id: '1', label: '1st prize', points: 40 },
      { id: '2', label: '2nd prize', points: 35 },
      { id: '3', label: '3rd prize', points: 30 },
    ] },
    cap: '3.15', page: 17,
    strong: ['smart india hackathon', 'sih', 'kavach', 'ministry of education', 'aicte', 'national hackathon', 'grand finale'],
    weak: ['hackathon'],
    notes: ['Only prize winners get points here. Taking part in a national hackathon without winning is not listed in Table 2; ask your SFA whether your college counts it under Group II.'],
  },
  {
    id: '3.16', sr: '3.16', group: 3, head: 'National & International Hackathons',
    title: 'International hackathon',
    detail: 'E.g. NASA Space Apps Challenge, Microsoft Imagine Cup, Google Solution Challenge, IBM Call for Code, Meta Global Hackathon, IEEE YESIST12, AWS hackathons, HackZurich, Junction.',
    evidence: 'Certificate issued by the hackathon organising authority.',
    scoring: { kind: 'options', options: [
      { id: '1', label: '1st prize', points: 40 },
      { id: '23', label: '2nd or 3rd prize', points: 35 },
      { id: 'p', label: 'Participation', points: 30 },
    ] },
    cap: '3.16', page: 17,
    strong: ['nasa space apps', 'space apps challenge', 'imagine cup', 'google solution challenge', 'solution challenge', 'call for code', 'meta global hackathon', 'yesist12', 'yesist 12', 'aws hackathon', 'hackzurich', 'hack zurich'],
    weak: ['international hackathon', 'global', 'junction'],
  },
  {
    id: '3.17', sr: '3.17', group: 3, head: 'Skill Development Courses',
    title: 'Skilling certificate (approved by the University)',
    detail: 'Courses on the University\'s approved list, including KTU + K-DISC courses, SWAYAM / NPTEL and the Spoken Tutorial project of IIT Bombay as approved by the Academic Council.',
    evidence: 'Certificate from the platform or organisation; the SFA checks the course is on the approved list and that the duration is shown.',
    scoring: { kind: 'perHour', pointsPerHour: 1 },
    cap: '3.17', page: 17,
    strong: ['nptel', 'swayam', 'spoken tutorial', 'elite', 'online course', 'course completion', 'successfully completed the course', 'certificate of completion', 'coursera', 'udemy', 'edx', 'infosys springboard', 'great learning', 'simplilearn', 'linkedin learning', 'cisco networking academy', 'springboard', 'infosys', 'onwingspan', 'completing the course', 'successfully completing', 'futureskills', 'nasscom', 'sector skills council', 'kaggle', 'intensive course', 'job simulation', 'forage', 'great learning', 'guvi', 'skill india'],
    weak: ['course', 'hours', 'weeks', 'certification', 'completed'],
    notes: ['1 point per hour of an approved course.', 'No points for courses that are not on the University\'s approved and published list.'],
  },
];

export const RULE_BY_ID: Record<string, Rule> = Object.fromEntries(RULES.map((r) => [r.id, r]));
export const CAP_BY_KEY: Record<string, Cap> = Object.fromEntries(CAPS.map((c) => [c.key, c]));

export const GENERAL_RULES: string[] = [
  'Participation and winning points cannot be combined for the same event. If you win, only the winning points count, and only your highest level of achievement counts (e.g. college winner, then state winner: only the state points count).',
  'Every activity has a maximum point limit. You cannot claim beyond the maximum for any segment.',
  'Points depend on the merit of participation, the level of achievement (College / Zonal / State / National / International) and meeting the certification and verification requirements.',
  '3 Activity Credits are mandatory for the degree. They are not counted in SGPA or CGPA.',
  'The degree will not be awarded until the minimum activity points are earned; final semester results may be withheld.',
  'Only activities completed during your programme count. Certificates from before you joined do not.',
  'Submitting fake or fraudulent documents cancels your activity points and leads to disciplinary action.',
  'Keep a personal Activity Points File each semester with all proofs; your Senior Faculty Advisor (SFA) verifies it at the end of every semester.',
];

export function maxRulePoints(rule: Rule): number {
  const s = rule.scoring;
  switch (s.kind) {
    case 'levels': return Math.max(...s.points);
    case 'fixed': return s.points;
    case 'options': return Math.max(...s.options.map((o) => o.points));
    case 'perHour': return CAP_BY_KEY[rule.cap]?.max ?? 40;
  }
}
