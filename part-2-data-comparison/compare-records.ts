import { resolve } from 'node:path';
import { loadCsv, type Row } from './csv-loader';

export interface ComparisonResult {
  missing: string[];
  unexpected: string[];
  mismatched: Array<{
    key: string;
    fields: Record<string, { expected: unknown; actual: unknown }>;
  }>;
}

function isSameValue(a: unknown, b: unknown): boolean {
  const valA = String(a ?? '').trim();
  const valB = String(b ?? '').trim();

  // Compare numeric strings by value so "1500" and "1500.00" match
  if (valA && valB && !isNaN(Number(valA)) && !isNaN(Number(valB))) {
    return Number(valA) === Number(valB);
  }

  return valA.toLowerCase() === valB.toLowerCase();
}

function buildLookup(rows: Row[], key: string, name: string): Map<string, Row> {
  const map = new Map<string, Row>();

  for (const row of rows) {
    const keyValue = String(row[key] ?? '').trim();
    if (!keyValue) {
      throw new Error(`Missing key "${key}" in ${name}`);
    }

    const lowerKey = keyValue.toLowerCase();
    if (map.has(lowerKey)) {
      throw new Error(`Duplicate key "${keyValue}" in ${name}`);
    }

    map.set(lowerKey, row);
  }

  return map;
}

/**
 * Compares expected and actual rows by key and returns missing, unexpected, and mismatched fields.
 */
export function compareRecords(expected: Row[], actual: Row[], key: string): ComparisonResult {
  const expectedMap = buildLookup(expected, key, 'expected');
  const actualMap = buildLookup(actual, key, 'actual');

  const missing: string[] = [];
  const unexpected: string[] = [];
  const mismatched: ComparisonResult['mismatched'] = [];

  for (const [normKey, expRow] of expectedMap) {
    const actRow = actualMap.get(normKey);
    if (!actRow) {
      missing.push(String(expRow[key]));
      continue;
    }

    const diffs: Record<string, { expected: unknown; actual: unknown }> = {};
    const fields = new Set([...Object.keys(expRow), ...Object.keys(actRow)]);

    for (const field of fields) {
      if (field !== key && !isSameValue(expRow[field], actRow[field])) {
        diffs[field] = { expected: expRow[field], actual: actRow[field] };
      }
    }

    if (Object.keys(diffs).length > 0) {
      mismatched.push({ key: String(expRow[key]), fields: diffs });
    }
  }

  for (const [normKey, actRow] of actualMap) {
    if (!expectedMap.has(normKey)) {
      unexpected.push(String(actRow[key]));
    }
  }

  return { missing, unexpected, mismatched };
}

/**
 * Formats a comparison result into readable report text.
 */
export function formatReport(result: ComparisonResult): string {
  const lines = [
    `Missing: ${result.missing.join(', ') || 'None'}`,
    `Unexpected: ${result.unexpected.join(', ') || 'None'}`,
  ];

  if (result.mismatched.length === 0) {
    lines.push('Mismatched: None');
  } else {
    lines.push('Mismatched:');
    for (const item of result.mismatched) {
      for (const [field, diff] of Object.entries(item.fields)) {
        lines.push(`- ${item.key}.${field}: expected "${diff.expected}", actual "${diff.actual}"`);
      }
    }
  }

  return lines.join('\n');
}

if (require.main === module) {
  let dataDir = resolve(__dirname, 'data');
  if (__dirname.endsWith('dist')) {
    dataDir = resolve(__dirname, '../data');
  }

  const expected = loadCsv(resolve(dataDir, 'expected.csv'));
  const actual = loadCsv(resolve(dataDir, 'actual.csv'));

  const result = compareRecords(expected, actual, 'policy_id');
  console.log(formatReport(result));
}
