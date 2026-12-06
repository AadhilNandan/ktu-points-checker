import { describe, it, expect } from 'vitest';
import { analyze } from './analyze';
import { computeTotals, type Entry } from './tracker';

const top = (text: string) => analyze(text).candidates[0];

describe('analyze', () => {
  it('sports winner, single event, state level', () => {
    const c = top('CERTIFICATE OF MERIT. This is to certify that Arun secured First Prize in 100m Athletics at the KTU Inter Zone Sports Meet held on 12/02/2025');
    expect(c.rule.id).toBe('1.2');
    expect(c.selection.level).toBe('state');
    expect(c.points).toBe(20);
  });
  it('team winner goes to 1.3', () => {
    const c = top('Second place in the football tournament (team) at the zonal level sports meet');
    expect(c.rule.id).toBe('1.3');
    expect(c.points).toBe(5);
  });
  it('tech fest participation defaults to college level', () => {
    const c = top('Certificate of Participation. Participated in the coding competition at TechFest 2025 organised by ABC College of Engineering');
    expect(c.rule.id).toBe('2.1');
    expect(c.points).toBe(2);
  });
  it('NPTEL course is skilling with hours', () => {
    const c = top('NPTEL Online Certification. Successfully completed the course Data Structures (12 week course, 40 hours). IIT Madras. SWAYAM');
    expect(c.rule.id).toBe('3.17');
    expect(c.points).toBe(40);
  });
  it('workshop at IIT goes to 2.5', () => {
    const c = top('Certificate. Attended the two-day workshop on Machine Learning conducted by Indian Institute of Technology Palakkad');
    expect(c.rule.id).toBe('2.5');
    expect(c.warnings.length).toBe(0);
  });
  it('paper at affiliated college goes to 2.9, winner to 2.10', () => {
    expect(top('Presented a paper titled Smart Farming at the national conference held at XYZ College of Engineering').rule.id).toBe('2.9');
    const w = top('First prize for paper presentation, paper titled Smart Farming, XYZ College of Engineering');
    expect(w.rule.id).toBe('2.10');
    expect(w.points).toBe(10);
  });
  it('blood donation', () => {
    expect(top('Voluntary blood donor certificate. Donated blood at the District Hospital Blood Bank').rule.id).toBe('1.8');
  });
  it('NCC C certificate', () => {
    const c = top('National Cadet Corps. Cadet has passed the C Certificate examination');
    expect(c.rule.id).toBe('1.19');
    expect(c.points).toBe(30);
  });
  it('IELTS band', () => {
    const c = top('IELTS Academic Test Report Form. Overall Band Score 7.0');
    expect(c.rule.id).toBe('2.21');
    expect(c.points).toBe(25);
  });
  it('GATE rank', () => {
    const c = top('GATE 2025 Scorecard. Graduate Aptitude Test in Engineering. All India Rank 4210. Qualified');
    expect(c.rule.id).toBe('2.22');
    expect(c.points).toBe(30);
  });
  it('long internship by dates', () => {
    const c = top('Internship Certificate. Has completed an internship with Acme Ltd from 01/01/2025 to 30/04/2025');
    expect(c.rule.id).toBe('3.3');
    expect(c.points).toBe(15);
  });
  it('short internship', () => {
    const c = top('Internship completion. Completed internship from 01/06/2025 to 20/06/2025 at Acme');
    expect(c.rule.id).toBe('2.20');
  });
  it('SIH winner is 3.15', () => {
    const c = top('Smart India Hackathon 2024 Grand Finale. Winner, First Prize. Ministry of Education');
    expect(c.rule.id).toBe('3.15');
    expect(c.points).toBe(40);
  });
  it('"technical" does not trigger NIC', () => {
    const r = analyze('Technical quiz participation').candidates.map((c) => c.rule.id);
    expect(r).not.toContain('1.16');
  });
});

describe('totals', () => {
  it('applies segment cap and group cap', () => {
    const mk = (ruleId: string, sel = {}, i = 0): Entry => ({ id: String(i), ruleId, selection: sel, title: 'x' + i, date: '', addedAt: i });
    const t = computeTotals([mk('1.8', {}, 1), mk('1.8', {}, 2), mk('1.8', {}, 3), mk('1.11', {}, 4), mk('1.21', {}, 5)], { studentType: 'regular', programmeStart: '' });
    expect(t.groups[1].raw).toBe(50);
    expect(t.groups[1].counted).toBe(40); // blood capped at 10, then group cap 40
  });
});

describe('titles', () => {
  it('uses the course name, not the student name', () => {
    const a = analyze('NPTEL Online Certification\nThis certificate is awarded to\nARJUN K\nfor successfully completing the course\nProgramming, Data Structures and Algorithms using Python\n40 hours');
    expect(a.detected.title).toBe('Programming, Data Structures and Algorithms using Python');
  });
  it('drops OCR noise instead of saving it as the title', () => {
    const a = analyze('CERTIFICATE\nfor successfully completing the course\nFr| ;e {a] Wo =i Ss\nNPTEL 40 hours');
    expect(a.detected.title).toBeNull();
  });
  it('quotes the certificate in the reason', () => {
    const c = analyze('This is to certify that the student donated blood at the camp held on 12/03/2025').candidates[0];
    expect(c.reasons[0]).toMatch(/^The certificate says “.*blood/);
  });
});

describe('real certificate wording (names removed)', () => {
  it('Infosys Springboard course is skilling, not first-aid training', () => {
    const c = top('Infosys Navigate your next The certificate is awarded to STUDENT for successfully completing the course Basics of Python on July 11,2025 Springooa Thirumala Arohi Executive Vice President and Global Head Issued on: Friday, July 11, 2025 Education, Training & Assessment (ETA) To verify, scan the QR code at https://verify.onwingspan.com Infosys Limited');
    expect(c.rule.id).toBe('3.17');
  });
  it('NASSCOM FutureSkills 30 hours is skilling, not aptitude', () => {
    const c = top('futureskills nasscom GOVERNMENT OF INDIA CERTIFICATE This is to certify that STUDENT has successfully cleared the assessment on Digital 101 — 30 Hours Aligned to Competency Standards developed by IT-ITeS Sector Skills Council NASSCOM Detailed Scorecard included');
    expect(c.rule.id).toBe('3.17');
    expect(c.points).toBe(30);
  });
  it('Forage job simulation warns it is unlikely to count', () => {
    const c = top('Deloitte. STUDENT Cyber Job Simulation Certificate of Completion October 19th, 2025 has completed practical tasks in: Cyber security Forage');
    expect(c.rule.id).toBe('3.17');
    expect(c.warnings.join(' ')).toMatch(/job simulation/);
  });
  it('NASA Space Apps participation is 3.16 for 30', () => {
    const c = top('The 2025 NASA International Space Apps Challenge proudly presents this certificate to STUDENT for outstanding participation');
    expect(c.rule.id).toBe('3.16');
    expect(c.points).toBe(30);
  });
  it('idea pitching competition is a Group II event, not a hobby club role', () => {
    const c = top('CERTIFICATE OF PARTICIPATION FOR ACTIVELY PARTICIPATING IN EUREKA! 2025 — SDG-BASED IDEA PITCHING COMPETITION, ORGANIZED BY ENTREPRENEURSHIP CELL HELD ON 23RD AUGUST 2025 AT JYOTHI ENGINEERING COLLEGE. E CELL, CONVENOR HOD');
    expect(c.rule.group).toBe(2);
  });
  it('Shaastra at IIT Madras: tech fest, national level assumed', () => {
    const c = top('CERTIFICATE OF PARTICIPATION This certificate is proudly awarded to STUDENT for participating in SHAASTRA SMART CITY CHALLENGE - FINALS Conducted by Shaastra, IIT Madras on the 05-01-2026');
    expect(c.rule.id).toBe('2.1');
    expect(c.selection.level).toBe('national');
    expect(c.points).toBe(20);
  });
  it('K! Hacks idea submission is a tech event, not sports', () => {
    expect(top('Certificate of Participation This is to certify that STUDENT has participated in K! Hacks 3.0 - Idea Submission organised by Anna University, Chennai').rule.id).toBe('2.1');
  });
  it('NSS-hosted competition is not two years of NSS volunteering', () => {
    const c = top('CERTIFICATE OF PARTICIPATION has participated in the All Kerala Water Quality and Sanitation Awareness competition held under the auspices of Centre for Water Research and Education, Indian Society for Technical Education (ISTE) and National Service Scheme (NSS) of Jyothi Engineering College');
    expect(c.rule.id).not.toBe('1.11');
    expect(c.selection.level).toBe('state');
  });
});
