/**
 * Closed RAG retrieval (Layer 1). Facts come only from Supabase, each tagged
 * with its source. The AI later explains these facts and nothing else.
 */
import { createClient } from '@supabase/supabase-js';
import { embed } from 'ai';

export const EMBEDDING_MODEL = 'voyage/voyage-4-lite'; // must match the loader

export const SOURCES = {
  onet: { tag: '[S1]', name: 'O*NET 31.0 Database, U.S. Department of Labor', url: 'https://www.onetcenter.org/database.html' },
  bls: { tag: '[S2]', name: 'BLS Employment Projections 2025–35', url: 'https://www.bls.gov/emp/' },
  nces: { tag: '[S3]', name: 'NCES CIP 2020 to SOC 2018 crosswalk', url: 'https://nces.ed.gov/ipeds/cipcode/resources.aspx?y=56' },
  cos: { tag: '[S4]', name: 'CareerOneStop, U.S. Department of Labor', url: 'https://www.careeronestop.org' },
} as const;

export type Career = {
  code: string;
  title: string;
  task: string | null;
  training: string | null;
  pay: string | null;
  /** The job group's name when BLS reports this pay for several careers together. */
  payGroup: string | null;
  growth: string | null;
  trainingUrl: string;
};

const PLAIN_EDUCATION: Record<string, string> = {
  'No formal educational credential': 'No diploma needed',
  'High school diploma or equivalent': 'High school diploma or GED',
  'Postsecondary nondegree award': 'Certificate after high school',
  'Some college, no degree': 'Some college',
};

export function plainEducation(e: string | null): string | null {
  return e ? PLAIN_EDUCATION[e] ?? e : null;
}

export const money = (n: number | null) => (n == null ? null : `$${n.toLocaleString('en-US')}`);

export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY');
  return createClient(url, key, { auth: { persistSession: false } });
}

export const isRateLimit = (err: unknown) =>
  /rate limit|too many requests|429/i.test(String(err instanceof Error ? `${err.name} ${err.message}` : err));

export function retryAfterSeconds(err: unknown): number {
  const m = String(err instanceof Error ? err.message : err).match(/retry after (\d+)/i);
  return m ? Math.min(Number(m[1]), 120) : 60;
}

type Row = { occupation_code: string; title: string };
/** Catch-all "All Other" careers have little data and confuse people, so they're skipped. */
const specific = (rows: Row[]) => rows.filter((r) => !/all other/i.test(r.title)).map((r) => r.occupation_code);

/** Hybrid search by meaning + words. Falls back to words only if the AI is busy. */
export async function searchCareers(query: string, count = 8): Promise<{ codes: string[]; usedMeaning: boolean }> {
  const client = db();
  if (!query) return { codes: [], usedMeaning: false };
  try {
    const { embedding } = await embed({ model: EMBEDDING_MODEL, value: query, maxRetries: 0 });
    const { data, error } = await client.rpc('search_careers', { query_embedding: embedding, query_text: query, match_count: count });
    if (error) throw new Error(error.message);
    return { codes: specific(data as Row[]), usedMeaning: true };
  } catch (err) {
    if (!isRateLimit(err)) console.error('Meaning search failed, using word search:', err instanceof Error ? err.message : err);
    const words = query.split(/\W+/).filter((w) => w.length > 3).join(' or ');
    const { data } = await client.rpc('search_careers_text', { query_text: words || query, match_count: count });
    return { codes: specific((data ?? []) as Row[]), usedMeaning: false };
  }
}

export async function careersByInterests(types: string[], count = 3): Promise<string[]> {
  const { data, error } = await db().rpc('careers_by_interests', { interest_types: types, match_count: count });
  if (error) throw new Error(error.message);
  return (data as { occupation_code: string }[]).map((r) => r.occupation_code);
}

export type Facts = {
  career: Career;
  description: string;
  tasks: string[];
  skills: string[];
  knowledge: string[];
  interests: string[];
  jobZone: string | null;
  educationRaw: string | null;
  majors: string[];
};

type SocGroup = {
  title: string;
  typical_education: string | null;
  median_wage: number | null;
  employment_change_pct: number | null;
  career_count: number;
};

/** Looks up everything about a few careers in plain database queries (no AI). */
export async function careerFacts(codes: string[]): Promise<Facts[]> {
  if (codes.length === 0) return [];
  const client = db();
  const [occ, tasks, skills, interests, zones] = await Promise.all([
    client
      .from('occupations')
      .select('code, soc_code, title, description, job_zone, soc_groups(title, typical_education, median_wage, employment_change_pct, career_count)')
      .in('code', codes),
    client.from('occupation_tasks').select('occupation_code, task, rank').in('occupation_code', codes).lte('rank', 3).order('rank'),
    client.from('occupation_skills').select('occupation_code, kind, name, rank').in('occupation_code', codes).lte('rank', 5).order('rank'),
    client.from('occupation_interests').select('occupation_code, interest, score').in('occupation_code', codes).order('score', { ascending: false }),
    client.from('job_zones').select('zone, name'),
  ]);
  for (const r of [occ, tasks, skills, interests, zones]) if (r.error) throw new Error(r.error.message);
  const socs = [...new Set((occ.data ?? []).map((o) => o.soc_code))];
  const links = await client.from('major_occupations').select('soc_code, majors(title)').in('soc_code', socs).limit(200);
  if (links.error) throw new Error(links.error.message);

  const zoneName = new Map((zones.data ?? []).map((z) => [z.zone, z.name]));
  const byCode = new Map((occ.data ?? []).map((o) => [o.code, o]));
  return codes
    .map((code) => byCode.get(code))
    .filter((o): o is NonNullable<typeof o> => Boolean(o))
    .map((o) => {
      // BLS facts belong to the job group (6-digit SOC), not to each O*NET career.
      const g = o.soc_groups as unknown as SocGroup | null;
      const t = (tasks.data ?? []).filter((x) => x.occupation_code === o.code).map((x) => x.task);
      const s = (skills.data ?? []).filter((x) => x.occupation_code === o.code);
      const majors = (links.data ?? [])
        .filter((l) => l.soc_code === o.soc_code)
        .map((l) => (l.majors as unknown as { title: string } | null)?.title)
        .filter((x): x is string => Boolean(x))
        .slice(0, 4);
      return {
        career: {
          code: o.code,
          title: o.title,
          task: t[0] ?? null,
          training: plainEducation(g?.typical_education ?? null),
          pay: g?.median_wage ? `${money(g.median_wage)} a year` : null,
          payGroup: g?.median_wage && g.career_count > 1 ? g.title : null,
          growth: g?.employment_change_pct != null ? `${g.employment_change_pct}%` : null,
          trainingUrl: `https://www.careeronestop.org/Toolkit/Training/find-local-training.aspx?keyword=${encodeURIComponent(o.title)}`,
        },
        description: o.description,
        tasks: t,
        skills: s.filter((x) => x.kind === 'skill').map((x) => x.name),
        knowledge: s.filter((x) => x.kind === 'knowledge').map((x) => x.name),
        interests: (interests.data ?? []).filter((x) => x.occupation_code === o.code).slice(0, 2).map((x) => x.interest),
        jobZone: o.job_zone ? zoneName.get(o.job_zone) ?? null : null,
        educationRaw: g?.typical_education ?? null,
        majors,
      };
    });
}

/** Majors whose names match words in the message, with the careers they lead to. */
export async function matchingMajors(text: string): Promise<{ title: string; careers: string[] }[]> {
  if (!/\bmajor|degree|study|studying|college\b/i.test(text)) return [];
  const words = text.toLowerCase().match(/[a-z]{5,}/g) ?? [];
  const stop = new Set(['major', 'degree', 'study', 'college', 'could', 'should', 'where', 'which', 'about', 'there', 'their', 'would', 'career', 'careers', 'studying', 'choose', 'parents']);
  const terms = [...new Set(words.filter((w) => !stop.has(w)))].slice(0, 4);
  if (terms.length === 0) return [];
  const client = db();
  const { data } = await client
    .from('majors')
    .select('title, major_occupations(soc_code)')
    .or(terms.map((t) => `title.ilike.%${t}%`).join(','))
    .limit(3);
  const out: { title: string; careers: string[] }[] = [];
  for (const m of data ?? []) {
    const socs = ((m.major_occupations ?? []) as { soc_code: string }[]).map((x) => x.soc_code);
    if (socs.length === 0) continue;
    const { data: occ } = await client.from('occupations').select('title').in('soc_code', socs).not('title', 'ilike', '%all other%').limit(6);
    out.push({ title: m.title, careers: (occ ?? []).map((o) => o.title) });
  }
  return out;
}

/**
 * Plain-language versions of the BLS education and training definitions
 * (https://www.bls.gov/emp/documentation/definitions.htm, checked 2026-12-05),
 * so the AI explains terms from a source instead of from memory.
 */
const TERMS = [
  'High school diploma or equivalent: finishing high school, or an equivalent such as the GED.',
  'Postsecondary nondegree award (a certificate after high school): a program that ends in a certificate or award, not a degree. Some take only a few weeks, and others take 1 to 2 years.',
  'Some college, no degree: a high school diploma plus one or more college classes that did not end in a degree.',
  "Associate's degree: usually at least 2 years of full-time study after high school.",
  "Bachelor's degree: usually at least 4 years of full-time study after high school.",
  "Master's degree: usually 1 or 2 years of full-time study after a bachelor's degree.",
  "Doctoral or professional degree: usually at least 3 years of full-time study after a bachelor's degree.",
  'Apprenticeship: learning a job by working with a sponsor and taking related classes at the same time. A typical program lasts 3 to 5 years.',
];

/** Builds the CONTEXT block the AI must answer from, with source tags. */
export function buildContext(facts: Facts[], majors: { title: string; careers: string[] }[], interestPicks: string[]): string {
  const lines = ['SOURCES'];
  for (const s of Object.values(SOURCES)) lines.push(`${s.tag} ${s.name}`);
  lines.push('', 'CAREERS FOUND FOR THIS MESSAGE');
  if (facts.length === 0) lines.push('(none found)');
  facts.forEach((f, i) => {
    lines.push(`${i + 1}. ${f.career.title}`);
    lines.push(`   - What they do ${SOURCES.onet.tag}: ${f.description}`);
    if (f.tasks.length) lines.push(`   - Main tasks ${SOURCES.onet.tag}: ${f.tasks.join(' | ')}`);
    if (f.skills.length) lines.push(`   - Top skills ${SOURCES.onet.tag}: ${f.skills.join(', ')}`);
    if (f.knowledge.length) lines.push(`   - Knowledge areas ${SOURCES.onet.tag}: ${f.knowledge.join(', ')}`);
    if (f.interests.length) lines.push(`   - Interest types ${SOURCES.onet.tag}: ${f.interests.join(', ')}`);
    if (f.jobZone) lines.push(`   - Preparation ${SOURCES.onet.tag}: ${f.jobZone}`);
    if (f.educationRaw) lines.push(`   - Typical education to start ${SOURCES.bls.tag}: ${f.educationRaw}${f.career.training !== f.educationRaw ? ` (${f.career.training})` : ''}`);
    if (f.career.pay) {
      const group = f.career.payGroup ? ` (BLS reports this for the whole "${f.career.payGroup}" job group, not this career alone)` : '';
      lines.push(`   - National median pay in 2025 ${SOURCES.bls.tag}: ${f.career.pay}${group}`);
    }
    if (f.career.growth) lines.push(`   - Expected change in jobs, 2025 to 2035 ${SOURCES.bls.tag}: ${f.career.growth}`);
    if (f.majors.length) lines.push(`   - Majors that lead here ${SOURCES.nces.tag}: ${f.majors.join('; ')}`);
    lines.push(`   - Training, apprenticeships and job centers ${SOURCES.cos.tag}: the "Find training" link on this career's card`);
  });
  if (majors.length) {
    lines.push('', 'MAJORS MENTIONED IN THE MESSAGE');
    for (const m of majors) lines.push(`- ${m.title} leads to ${SOURCES.nces.tag}: ${m.careers.join('; ')}`);
  }
  if (interestPicks.length) {
    lines.push('', `THE PERSON'S "THIS OR THAT?" PICKS ${SOURCES.onet.tag}: mostly ${interestPicks.join(' and ')}`);
  }
  lines.push('', `WHAT EDUCATION AND TRAINING WORDS MEAN ${SOURCES.bls.tag} (use these to explain a term; they don't say how long any one career takes)`);
  for (const t of TERMS) lines.push(`- ${t}`);
  lines.push('', 'No guides about applying to college or financial aid are loaded yet. For those questions, say you do not have that information yet and point to a school counselor or studentaid.gov.');
  return lines.join('\n');
}
