/** Where the raw files live, and the credit line for each source. */
import { join } from 'node:path';

export const RAW_DIR = join(import.meta.dirname, '..', 'data', 'raw');

export function onetVersion(): string {
  return process.env.ONET_VERSION?.trim() || '31.0';
}

/** e.g. 31.0 → db_31_0_text.zip */
export function onetZipName(): string {
  return `db_${onetVersion().replace('.', '_')}_text.zip`;
}

export function sourceRows(downloadedOn: string, blsLoaded: boolean) {
  const v = onetVersion();
  const rows = [
    {
      id: 'onet',
      name: 'O*NET Database',
      version: `O*NET ${v} Database`,
      url: 'https://www.onetcenter.org/database.html',
      license: 'CC BY 4.0',
      credit:
        `This app uses the O*NET ${v} Database by the U.S. Department of Labor, Employment and Training ` +
        'Administration (USDOL/ETA), under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. ' +
        'We changed the format of the data for this app; USDOL/ETA has not approved or tested these changes.',
      downloaded_on: downloadedOn,
    },
    {
      id: 'cip_soc',
      name: 'CIP 2020 to SOC 2018 Crosswalk',
      version: 'CIP 2020 / SOC 2018',
      url: 'https://nces.ed.gov/ipeds/cipcode/resources.aspx?y=56',
      license: 'U.S. government work (public domain)',
      credit: 'Majors and the careers they lead to: National Center for Education Statistics and the Bureau of Labor Statistics.',
      downloaded_on: downloadedOn,
    },
    {
      id: 'careeronestop',
      name: 'CareerOneStop',
      version: 'Links (MVP 1)',
      url: 'https://www.careeronestop.org',
      license: 'Links to CareerOneStop pages, sponsored by the U.S. Department of Labor',
      credit: 'Training, apprenticeships and job centers: CareerOneStop, sponsored by the U.S. Department of Labor.',
      downloaded_on: null,
    },
    {
      id: 'studentaid',
      name: 'Federal Student Aid',
      version: null,
      url: 'https://studentaid.gov',
      license: 'U.S. government work',
      credit: 'Financial aid steps: Federal Student Aid, U.S. Department of Education (studentaid.gov).',
      downloaded_on: null,
    },
  ];
  if (blsLoaded) {
    rows.push({
      id: 'bls_ep',
      name: 'BLS Employment Projections',
      version: 'Employment Projections 2025–35, Table 1.2 (median wage for 2025)',
      url: 'https://www.bls.gov/emp/',
      license: 'U.S. government work (public domain)',
      credit: 'Pay, job outlook and typical education: U.S. Bureau of Labor Statistics, Employment Projections.',
      downloaded_on: downloadedOn,
    });
  }
  return rows;
}
