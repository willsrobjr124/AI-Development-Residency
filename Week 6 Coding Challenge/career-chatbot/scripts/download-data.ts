/**
 * Downloads the public source files into data/raw/ (which is not committed).
 *
 *   npm run data:download
 *
 * O*NET and NCES files download automatically. The BLS file must be saved by
 * hand, because the BLS website blocks automated downloads (see the message at
 * the end).
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { RAW_DIR, onetVersion, onetZipName } from './sources';

const FILES = [
  {
    label: `O*NET ${onetVersion()} Database (text files)`,
    url: `https://www.onetcenter.org/dl_files/database/${onetZipName()}`,
    path: join(RAW_DIR, onetZipName()),
    hint: 'Check the version number at https://www.onetcenter.org/database.html and set ONET_VERSION in .env.',
  },
  {
    label: 'NCES CIP 2020 to SOC 2018 crosswalk',
    url: 'https://nces.ed.gov/ipeds/cipcode/Files/CIP2020_SOC2018_Crosswalk.xlsx',
    path: join(RAW_DIR, 'CIP2020_SOC2018_Crosswalk.xlsx'),
    hint: 'Find the current link at https://nces.ed.gov/ipeds/cipcode/resources.aspx?y=56',
  },
  {
    label: 'NCES CIP 2020 codes and titles',
    url: 'https://nces.ed.gov/ipeds/cipcode/Files/CIPCode2020.csv',
    path: join(RAW_DIR, 'CIPCode2020.csv'),
    hint: 'Find the current link at https://nces.ed.gov/ipeds/cipcode/resources.aspx?y=56',
  },
];

async function download(file: (typeof FILES)[number]): Promise<boolean> {
  if (existsSync(file.path)) {
    console.log(`✓ Already downloaded: ${file.label}`);
    return true;
  }
  process.stdout.write(`… Downloading ${file.label} `);
  const res = await fetch(file.url, { headers: { 'User-Agent': 'career-pathways-chatbot-data-loader' } });
  if (!res.ok) {
    console.log(`\n✗ Could not download (${res.status} ${res.statusText}) from ${file.url}`);
    console.log(`  ${file.hint}`);
    return false;
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  writeFileSync(file.path, bytes);
  console.log(`(${(bytes.length / 1_048_576).toFixed(1)} MB) ✓`);
  return true;
}

async function main() {
  mkdirSync(RAW_DIR, { recursive: true });
  let ok = true;
  for (const file of FILES) ok = (await download(file)) && ok;

  const bls = join(RAW_DIR, 'bls-occupation.xlsx');
  if (existsSync(bls)) {
    console.log('✓ Found the BLS file');
  } else {
    console.log(`
One file to save by hand (the BLS website blocks automated downloads):
  1. Open https://www.bls.gov/emp/tables.htm in your browser.
  2. Find "Occupational projections and worker characteristics" (Table 1.2)
     and download its Excel (XLSX) version.
  3. Save it as: ${bls}
The loader still runs without it, but careers won't have pay or job outlook.`);
  }
  if (!ok) process.exitCode = 1;
}

main();
