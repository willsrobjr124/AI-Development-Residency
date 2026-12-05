/**
 * Fills the Supabase tables from the files in data/raw/.
 *
 *   npm run data:check   → reads and checks everything, writes nothing
 *   npm run data:load    → replaces the data in Supabase
 *
 * Options: --skip-embeddings  (load everything except the meaning vectors)
 *
 * Needs SUPABASE_URL and SUPABASE_SECRET_KEY (and AI_GATEWAY_API_KEY unless
 * --skip-embeddings) in .env. The keys are never printed.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { embedMany } from 'ai';
import { parse as parseCsv } from 'csv-parse/sync';
import ExcelJS from 'exceljs';
import { strFromU8, unzipSync } from 'fflate';

import { RAW_DIR, onetVersion, onetZipName, sourceRows } from './sources';

const DRY_RUN = process.argv.includes('--dry-run');
const SKIP_EMBEDDINGS = process.argv.includes('--skip-embeddings');
// On Vercel AI Gateway's free tier. 1024 dimensions, matching career_chunks.embedding.
// The chatbot must embed questions with this same model.
const EMBEDDING_MODEL = 'voyage/voyage-4-lite';
const EMBEDDING_DIMENSIONS = 1024;
const RIASEC = ['Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional'];
const TOP_TASKS = 10;
const TOP_SKILLS = 10;
const TOP_RELATED = 10;

type Row = Record<string, string>;

// ---------------------------------------------------------------- helpers

function fail(message: string): never {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

/** Reads a tab-delimited O*NET file from the zip, checking the columns we need. */
function onetTable(files: Record<string, Uint8Array>, name: string, needed: string[]): Row[] {
  const entry = Object.keys(files).find((k) => k.endsWith(`/${name}`) || k === name);
  if (!entry) fail(`"${name}" is missing from ${onetZipName()}.`);
  const lines = strFromU8(files[entry]).replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.length > 0);
  const header = lines[0].split('\t').map((h) => h.trim());
  for (const col of needed) {
    if (!header.includes(col)) fail(`"${name}" has no "${col}" column. Columns found: ${header.join(', ')}`);
  }
  return lines.slice(1).map((line) => {
    const cells = line.split('\t');
    const row: Row = {};
    header.forEach((h, i) => (row[h] = (cells[i] ?? '').trim()));
    return row;
  });
}

/** NCES files sometimes store codes as ="01.0101" so Excel keeps the zeros. */
function cleanCode(value: unknown): string {
  return String(value ?? '').replace(/^=/, '').replace(/"/g, '').trim();
}

function cipCode(value: unknown): string {
  if (typeof value === 'number') return value.toFixed(4).padStart(7, '0');
  const s = cleanCode(value);
  return /^\d{1,2}\.\d{4}$/.test(s) ? s.padStart(7, '0') : s;
}

function groupBy<T>(items: T[], key: (t: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const list = map.get(k);
    if (list) list.push(item);
    else map.set(k, [item]);
  }
  return map;
}

function cellText(cell: ExcelJS.Cell): string {
  const v = cell.value as unknown;
  if (v == null) return '';
  if (typeof v === 'object' && v !== null) {
    const o = v as { richText?: { text: string }[]; result?: unknown; text?: string };
    if (o.richText) return o.richText.map((r) => r.text).join('');
    if (o.result !== undefined) return String(o.result);
    if (o.text !== undefined) return String(o.text);
  }
  return String(v);
}

function rawPath(name: string): string {
  return join(RAW_DIR, name);
}

// ---------------------------------------------------------------- O*NET

function readOnet() {
  const zipPath = rawPath(onetZipName());
  if (!existsSync(zipPath)) fail(`Can't find ${zipPath}. Run "npm run data:download" first.`);
  const files = unzipSync(readFileSync(zipPath));

  const occData = onetTable(files, 'Occupation Data.txt', ['O*NET-SOC Code', 'Title', 'Description']);
  const zones = onetTable(files, 'Job Zones.txt', ['O*NET-SOC Code', 'Job Zone']);
  const zoneRef = onetTable(files, 'Job Zone Reference.txt', ['Job Zone', 'Name', 'Experience', 'Education', 'Job Training', 'Examples']);
  // O*NET 31.0 (August 2026) renamed "Alternate Titles" to "Job Titles", split
  // "Skills" into Essential and Transferable Skills, and renamed "Interests" to
  // "Career Interest Types".
  const altTitles = onetTable(files, 'Job Titles.txt', ['O*NET-SOC Code', 'Job Title']);
  const taskStatements = onetTable(files, 'Task Statements.txt', ['O*NET-SOC Code', 'Task ID', 'Task']);
  const taskRatings = onetTable(files, 'Task Ratings.txt', ['O*NET-SOC Code', 'Task ID', 'Scale ID', 'Data Value']);
  const skillCols = ['O*NET-SOC Code', 'Element ID', 'Element Name', 'Scale ID', 'Data Value'];
  const skills = [
    ...onetTable(files, 'Essential Skills.txt', skillCols),
    ...onetTable(files, 'Transferable Skills.txt', skillCols),
  ];
  const knowledge = onetTable(files, 'Knowledge.txt', skillCols);
  const interests = onetTable(files, 'Career Interest Types.txt', ['O*NET-SOC Code', 'Element Name', 'Scale ID', 'Data Value']);
  const related = onetTable(files, 'Related Occupations.txt', ['O*NET-SOC Code', 'Related O*NET-SOC Code']);

  const zoneByCode = new Map(zones.map((z) => [z['O*NET-SOC Code'], Number(z['Job Zone'])]));

  const jobZones = zoneRef.map((z) => ({
    zone: Number(z['Job Zone']),
    name: z['Name'],
    experience: z['Experience'] || null,
    education: z['Education'] || null,
    training: z['Job Training'] || null,
    examples: z['Examples'] || null,
  }));

  const occupations = occData.map((o) => {
    const code = o['O*NET-SOC Code'];
    const zone = zoneByCode.get(code);
    return {
      code,
      soc_code: code.slice(0, 7),
      title: o['Title'],
      description: o['Description'],
      job_zone: zone && zone >= 1 && zone <= 5 ? zone : null,
      source_ids: ['onet'],
    };
  });
  const known = new Set(occupations.map((o) => o.code));

  // Other titles: drop duplicates and the career's own title.
  const titleOf = new Map(occupations.map((o) => [o.code, o.title.toLowerCase()]));
  const seenTitles = new Set<string>();
  const titles: { occupation_code: string; title: string }[] = [];
  for (const t of altTitles) {
    const code = t['O*NET-SOC Code'];
    const title = t['Job Title'];
    const key = `${code}|${title.toLowerCase()}`;
    if (!known.has(code) || !title || title.toLowerCase() === titleOf.get(code) || seenTitles.has(key)) continue;
    seenTitles.add(key);
    titles.push({ occupation_code: code, title });
  }

  // Tasks: ranked by O*NET importance (IM) where it's rated.
  const importance = new Map<string, number>();
  for (const r of taskRatings) {
    if (r['Scale ID'] === 'IM') importance.set(`${r['O*NET-SOC Code']}|${r['Task ID']}`, Number(r['Data Value']));
  }
  const tasks: { occupation_code: string; task: string; rank: number }[] = [];
  for (const [code, list] of groupBy(taskStatements, (t) => t['O*NET-SOC Code'])) {
    if (!known.has(code)) continue;
    list
      .map((t, i) => ({ t, i, im: importance.get(`${code}|${t['Task ID']}`) ?? 0 }))
      .sort((a, b) => b.im - a.im || a.i - b.i)
      .slice(0, TOP_TASKS)
      .forEach(({ t }, i) => tasks.push({ occupation_code: code, task: t['Task'], rank: i + 1 }));
  }

  // Skills and knowledge: top items by importance, skipping values O*NET suppresses.
  const skillRows: {
    occupation_code: string; kind: 'skill' | 'knowledge'; element_id: string; name: string; importance: number; rank: number;
  }[] = [];
  for (const [kind, table] of [['skill', skills], ['knowledge', knowledge]] as const) {
    const usable = table.filter((r) => r['Scale ID'] === 'IM' && r['Recommend Suppress'] !== 'Y');
    for (const [code, list] of groupBy(usable, (r) => r['O*NET-SOC Code'])) {
      if (!known.has(code)) continue;
      list
        .sort((a, b) => Number(b['Data Value']) - Number(a['Data Value']))
        .slice(0, TOP_SKILLS)
        .forEach((r, i) =>
          skillRows.push({
            occupation_code: code,
            kind,
            element_id: r['Element ID'],
            name: r['Element Name'],
            importance: Math.round(Number(r['Data Value']) * 100) / 100,
            rank: i + 1,
          }),
        );
    }
  }

  // Interests: the six occupational interest (OI) scores.
  const interestRows = interests
    .filter((r) => r['Scale ID'] === 'OI' && RIASEC.includes(r['Element Name']) && known.has(r['O*NET-SOC Code']))
    .map((r) => ({
      occupation_code: r['O*NET-SOC Code'],
      interest: r['Element Name'],
      score: Math.round(Number(r['Data Value']) * 100) / 100,
    }));

  // Similar careers: the closest ones first.
  const relatedRows: { occupation_code: string; related_code: string; rank: number }[] = [];
  for (const [code, list] of groupBy(related, (r) => r['O*NET-SOC Code'])) {
    if (!known.has(code)) continue;
    list
      .filter((r) => known.has(r['Related O*NET-SOC Code']) && r['Related O*NET-SOC Code'] !== code)
      .sort((a, b) => Number(a['Index'] ?? 0) - Number(b['Index'] ?? 0))
      .slice(0, TOP_RELATED)
      .forEach((r, i) => relatedRows.push({ occupation_code: code, related_code: r['Related O*NET-SOC Code'], rank: i + 1 }));
  }

  return { jobZones, occupations, titles, tasks, skillRows, interestRows, relatedRows };
}

// ---------------------------------------------------------------- BLS

type BlsRow = { typical_education: string | null; median_wage: number | null; employment_change_pct: number | null };

async function readBls(): Promise<Map<string, BlsRow> | null> {
  const path = rawPath('bls-occupation.xlsx');
  if (!existsSync(path)) return null;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);

  for (const ws of wb.worksheets) {
    // Find Table 1.2's header row: a code column, a median wage column and a
    // typical education column. (The BLS workbook has 12 tables; the others
    // have no education column, so they're skipped.)
    let headerRow = 0;
    let cols: { code?: number; pct?: number; wage?: number; edu?: number; type?: number } = {};
    ws.eachRow((row, n) => {
      if (headerRow) return;
      const found: typeof cols = {};
      row.eachCell((cell, c) => {
        const t = cellText(cell).toLowerCase().replace(/\s+/g, ' ');
        if (/matrix code|occupation code|soc code/.test(t)) found.code = c;
        else if (/employment change.*percent|percent change/.test(t)) found.pct = c;
        else if (/median annual wage/.test(t)) found.wage = c;
        else if (/typical education/.test(t)) found.edu = c;
        else if (/occupation type/.test(t)) found.type = c;
      });
      if (found.code && found.wage && found.edu) {
        headerRow = n;
        cols = found;
      }
    });
    if (!headerRow) continue;

    const out = new Map<string, BlsRow>();
    ws.eachRow((row, n) => {
      if (n <= headerRow) return;
      const code = cleanCode(cellText(row.getCell(cols.code!)));
      if (!/^\d{2}-\d{4}$/.test(code)) return;
      if (cols.type && !/line item/i.test(cellText(row.getCell(cols.type)))) return;
      const wageText = cellText(row.getCell(cols.wage!)).replace(/[^0-9.]/g, '');
      const pctText = cols.pct ? cellText(row.getCell(cols.pct)).replace(/[^0-9.\-]/g, '') : '';
      const edu = cols.edu ? cellText(row.getCell(cols.edu)).trim() : '';
      out.set(code, {
        median_wage: wageText ? Math.round(Number(wageText)) : null,
        employment_change_pct: pctText && !Number.isNaN(Number(pctText)) ? Math.round(Number(pctText) * 10) / 10 : null,
        typical_education: edu && edu !== '—' ? edu : null,
      });
    });
    return out;
  }
  fail('The BLS file has no sheet with code, "Median annual wage" and "Typical education" columns. Is it the file with Table 1.2?');
}

// ---------------------------------------------------------------- NCES

async function readMajors() {
  const csvPath = rawPath('CIPCode2020.csv');
  const xwalkPath = rawPath('CIP2020_SOC2018_Crosswalk.xlsx');
  if (!existsSync(csvPath) || !existsSync(xwalkPath)) fail('NCES files are missing. Run "npm run data:download" first.');

  const records = parseCsv(readFileSync(csvPath), { columns: true, bom: true, skip_empty_lines: true, relax_quotes: true }) as Row[];
  const cols = Object.keys(records[0] ?? {});
  const codeCol = cols.find((c) => /^cipcode$/i.test(c.trim()));
  const titleCol = cols.find((c) => /^ciptitle$/i.test(c.trim()));
  const defCol = cols.find((c) => /^cipdefinition$/i.test(c.trim()));
  if (!codeCol || !titleCol) fail(`CIPCode2020.csv has no CIPCode/CIPTitle columns. Columns found: ${cols.join(', ')}`);

  const majors = new Map<string, { cip_code: string; title: string; description: string | null }>();
  for (const r of records) {
    const code = cipCode(r[codeCol]);
    if (!/^\d{2}\.\d{4}$/.test(code)) continue; // 6-digit programs only
    majors.set(code, {
      cip_code: code,
      title: cleanCode(r[titleCol]).replace(/\.$/, ''),
      description: defCol ? cleanCode(r[defCol]) || null : null,
    });
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xwalkPath);
  const pairs = new Set<string>();
  for (const ws of wb.worksheets) {
    let headerRow = 0;
    let cipCol = 0;
    let socCol = 0;
    ws.eachRow((row, n) => {
      if (headerRow) return;
      row.eachCell((cell, c) => {
        const t = cellText(cell).toLowerCase().replace(/\s+/g, '');
        if (t === 'cip2020code') cipCol = c;
        if (t === 'soc2018code') socCol = c;
      });
      if (cipCol && socCol) headerRow = n;
      else {
        cipCol = 0;
        socCol = 0;
      }
    });
    if (!headerRow) continue;
    ws.eachRow((row, n) => {
      if (n <= headerRow) return;
      const cip = cipCode(row.getCell(cipCol).value);
      const soc = cleanCode(cellText(row.getCell(socCol)));
      if (!majors.has(cip) || !/^\d{2}-\d{4}$/.test(soc) || soc === '99-9999') return;
      pairs.add(`${cip}|${soc}`);
    });
  }
  if (pairs.size === 0) fail('No CIP-to-SOC pairs found. Check that the crosswalk has CIP2020Code and SOC2018Code columns.');

  const majorOccupations = [...pairs].map((p) => {
    const [cip_code, soc_code] = p.split('|');
    return { cip_code, soc_code };
  });
  return { majors: [...majors.values()], majorOccupations };
}

// ---------------------------------------------------------------- Career summaries

function buildChunks(
  data: ReturnType<typeof readOnet>,
  jobZoneName: Map<number, string>,
  educationBySoc: Map<string, string | null>,
) {
  const titles = groupBy(data.titles, (t) => t.occupation_code);
  const tasks = groupBy(data.tasks, (t) => t.occupation_code);
  const skills = groupBy(data.skillRows, (s) => s.occupation_code);
  const interests = groupBy(data.interestRows, (i) => i.occupation_code);

  return data.occupations.map((o) => {
    const parts = [`${o.title}.`];
    const other = (titles.get(o.code) ?? []).slice(0, 15).map((t) => t.title);
    if (other.length) parts.push(`Also called: ${other.join(', ')}.`);
    parts.push(o.description);
    const topTasks = (tasks.get(o.code) ?? []).slice(0, 5).map((t) => t.task);
    if (topTasks.length) parts.push(`Tasks: ${topTasks.join(' ')}`);
    const s = skills.get(o.code) ?? [];
    const sk = s.filter((x) => x.kind === 'skill').slice(0, 5).map((x) => x.name);
    const kn = s.filter((x) => x.kind === 'knowledge').slice(0, 5).map((x) => x.name);
    if (sk.length) parts.push(`Skills: ${sk.join(', ')}.`);
    if (kn.length) parts.push(`Knowledge: ${kn.join(', ')}.`);
    const top = (interests.get(o.code) ?? []).sort((a, b) => b.score - a.score).slice(0, 2).map((i) => i.interest);
    if (top.length) parts.push(`Interests: ${top.join(', ')}.`);
    if (o.job_zone) parts.push(`Preparation: ${jobZoneName.get(o.job_zone) ?? `Job Zone ${o.job_zone}`}.`);
    const education = educationBySoc.get(o.soc_code);
    if (education) parts.push(`Typical education: ${education}.`);
    return { occupation_code: o.code, content: parts.join(' ') };
  });
}

// ---------------------------------------------------------------- Supabase

async function insertAll(db: SupabaseClient, table: string, rows: object[], size = 500) {
  for (let i = 0; i < rows.length; i += size) {
    const { error } = await db.from(table).insert(rows.slice(i, i + size));
    if (error) fail(`Writing ${table} failed: ${error.message}`);
  }
  console.log(`  ✓ ${table}: ${rows.length.toLocaleString()} rows`);
}

async function clearAll(db: SupabaseClient) {
  // Deleting careers and majors also removes the rows that point to them.
  const steps: [string, string][] = [
    ['occupations', 'code'],
    ['majors', 'cip_code'],
    ['soc_groups', 'soc_code'],
    ['job_zones', 'zone'],
    ['sources', 'id'],
  ];
  for (const [table, key] of steps) {
    const { error } = await db.from(table).delete().not(key, 'is', null);
    if (error) fail(`Clearing ${table} failed: ${error.message}`);
  }
}

// ---------------------------------------------------------------- main

async function main() {
  console.log(`Career Pathways Chatbot data loader${DRY_RUN ? ' (check only, nothing is written)' : ''}\n`);

  const onet = readOnet();
  const bls = await readBls();
  const { majors, majorOccupations: allMajorLinks } = await readMajors();

  // Drop links to catch-all "All Other" careers (e.g. "Managers, All Other").
  // One of those SOC codes covers many unrelated O*NET careers, so a link like
  // Psychology → "Managers, All Other" would wrongly suggest Wind Energy Managers.
  const catchAllSocs = new Set(
    onet.occupations.filter((o) => o.code.endsWith('.00') && /all other/i.test(o.title)).map((o) => o.soc_code),
  );
  // Keep only links to job groups that have an O*NET career (the database checks this too).
  const onetSocs = new Set(onet.occupations.map((o) => o.soc_code));
  const majorOccupations = allMajorLinks.filter((m) => !catchAllSocs.has(m.soc_code) && onetSocs.has(m.soc_code));
  console.log(`Skipped ${allMajorLinks.length - majorOccupations.length} major links to catch-all "All Other" careers or to job groups with no O*NET career`);

  // Job groups (6-digit SOC). BLS reports pay, outlook and education per group,
  // so they're stored once per group instead of copied onto every career in it.
  // A group's name is its O*NET career ending in .00, when there is one.
  const careersBySoc = groupBy(onet.occupations, (o) => o.soc_code);
  const socGroups = [...careersBySoc].map(([soc_code, careers]) => {
    const b = bls?.get(soc_code);
    const named = careers.find((c) => c.code === `${soc_code}.00`) ?? [...careers].sort((a, z) => a.title.localeCompare(z.title))[0];
    return {
      soc_code,
      title: named.title,
      typical_education: b?.typical_education ?? null,
      median_wage: b?.median_wage ?? null,
      employment_change_pct: b?.employment_change_pct ?? null,
      career_count: careers.length,
    };
  });
  let blsMatched = 0;
  for (const o of onet.occupations) {
    if (!bls?.has(o.soc_code)) continue;
    o.source_ids = ['onet', 'bls_ep'];
    blsMatched++;
  }
  const educationBySoc = new Map(socGroups.map((g) => [g.soc_code, g.typical_education]));

  const jobZoneName = new Map(onet.jobZones.map((z) => [z.zone, z.name]));
  const chunks = buildChunks(onet, jobZoneName, educationBySoc);

  // ---- Checks
  const noZone = onet.occupations.filter((o) => !o.job_zone).length;
  console.log(`O*NET ${onetVersion()}`);
  console.log(`  Careers: ${onet.occupations.length.toLocaleString()} (${noZone} have no Job Zone in O*NET)`);
  console.log(`  Other titles: ${onet.titles.length.toLocaleString()} · Tasks: ${onet.tasks.length.toLocaleString()} · Skills and knowledge: ${onet.skillRows.length.toLocaleString()}`);
  console.log(`  Interest scores: ${onet.interestRows.length.toLocaleString()} · Similar-career links: ${onet.relatedRows.length.toLocaleString()} · Job Zones: ${onet.jobZones.length}`);
  console.log(`Job groups (SOC): ${socGroups.length.toLocaleString()} (${socGroups.filter((g) => g.career_count > 1).length} hold more than one career)`);
  console.log(bls ? `BLS: pay and outlook matched for ${blsMatched.toLocaleString()} careers` : 'BLS: file not found, so no pay or outlook (see "npm run data:download")');
  console.log(`NCES: ${majors.length.toLocaleString()} majors · ${majorOccupations.length.toLocaleString()} major-to-career links`);
  console.log(`Career summaries: ${chunks.length.toLocaleString()} (about ${Math.round(chunks.reduce((n, c) => n + c.content.length, 0) / 4 / 1000).toLocaleString()}k tokens to embed)`);
  if (onet.occupations.length < 500) fail('Fewer than 500 careers: the O*NET files look incomplete.');
  // O*NET 31.0 combined Job Zones 1 and 2 into one ("Job Zone 1-2"), stored as zone 2.
  if (onet.jobZones.length < 4) fail(`Expected at least 4 Job Zones, found ${onet.jobZones.length}.`);
  const zoneSet = new Set(onet.jobZones.map((z) => z.zone));
  const badZone = onet.occupations.filter((o) => o.job_zone && !zoneSet.has(o.job_zone)).length;
  if (badZone) fail(`${badZone} careers point to a Job Zone that isn't in Job Zone Reference.`);
  console.log(`\nSample summary:\n  ${chunks.find((c) => c.occupation_code === '29-1141.00')?.content ?? chunks[0].content}\n`);

  if (DRY_RUN) {
    console.log('✓ Check passed. Run "npm run data:load" to write to Supabase.');
    return;
  }

  // ---- Write
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) fail('Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env (see .env.example).');
  if (!SKIP_EMBEDDINGS && !process.env.AI_GATEWAY_API_KEY) fail('Add AI_GATEWAY_API_KEY to .env, or run with --skip-embeddings.');

  // Embed before touching the database, so a failure here leaves the old data in place.
  let embeddings: number[][] | null = null;
  if (!SKIP_EMBEDDINGS) {
    console.log(`Creating meaning vectors with ${EMBEDDING_MODEL}…`);
    embeddings = [];
    // The AI Gateway free tier allows 5 requests a minute, so send one batch
    // every 13 seconds and wait a minute if the limit is still reached.
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < chunks.length; i += 100) {
      if (i > 0) await sleep(13_000);
      for (let attempt = 1; ; attempt++) {
        try {
          const { embeddings: batch } = await embedMany({
            model: EMBEDDING_MODEL,
            values: chunks.slice(i, i + 100).map((c) => c.content),
            maxRetries: 0,
          });
          embeddings.push(...batch);
          break;
        } catch (err) {
          const limited = /rate limit/i.test(String(err instanceof Error ? err.message : err));
          if (!limited || attempt >= 4) throw err;
          process.stdout.write('  (rate limit reached, waiting a minute)');
          await sleep(65_000);
        }
      }
      process.stdout.write(`\r  ${Math.min(i + 100, chunks.length)} / ${chunks.length}`);
    }
    console.log('');
    if (embeddings.some((e) => e.length !== EMBEDDING_DIMENSIONS)) {
      fail(`Vectors are not ${EMBEDDING_DIMENSIONS} numbers long; the table expects ${EMBEDDING_DIMENSIONS}.`);
    }
  }

  const db = createClient(url, key, { auth: { persistSession: false } });
  const today = new Date(statSync(rawPath(onetZipName())).mtime).toISOString().slice(0, 10);

  console.log('Replacing the data in Supabase…');
  await clearAll(db);
  await insertAll(db, 'sources', sourceRows(today, Boolean(bls)));
  await insertAll(db, 'job_zones', onet.jobZones);
  await insertAll(db, 'soc_groups', socGroups);
  await insertAll(db, 'occupations', onet.occupations);
  await insertAll(db, 'occupation_titles', onet.titles, 1000);
  await insertAll(db, 'occupation_tasks', onet.tasks, 1000);
  await insertAll(db, 'occupation_skills', onet.skillRows, 1000);
  await insertAll(db, 'occupation_interests', onet.interestRows, 1000);
  await insertAll(db, 'related_occupations', onet.relatedRows, 1000);
  await insertAll(db, 'majors', majors, 1000);
  await insertAll(db, 'major_occupations', majorOccupations, 1000);
  await insertAll(
    db,
    'career_chunks',
    chunks.map((c, i) => ({ ...c, embedding: embeddings ? embeddings[i] : null })),
    100,
  );

  // ---- Read back
  const { count, error } = await db.from('occupations').select('*', { count: 'exact', head: true });
  if (error || count !== onet.occupations.length) fail(`Read-back check failed: expected ${onet.occupations.length} careers, found ${count}.`);
  console.log(`\n✓ Done. ${count?.toLocaleString()} careers are in Supabase.`);
}

main().catch((err) => fail(err instanceof Error ? err.message : String(err)));
