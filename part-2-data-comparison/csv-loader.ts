import { readFileSync } from 'node:fs';

export type Row = Record<string, string | number | undefined>;

/**
 * Reads a CSV file and returns each data row as an object keyed by header name.
 */
export function loadCsv(filePath: string): Row[] {
  const content = readFileSync(filePath, 'utf8').trim();
  if (!content) {
    throw new Error(`CSV file "${filePath}" is empty.`);
  }

  const lines = content.split(/\r?\n/).filter((line) => line.trim() !== '');
  const headers = lines[0].split(',').map((h) => h.trim());

  return lines.slice(1).map((line, index) => {
    const values = line.split(',');
    if (values.length !== headers.length) {
      throw new Error(
        `Row ${index + 2} in "${filePath}" has ${values.length} columns, expected ${headers.length}.`,
      );
    }

    const row: Row = {};
    headers.forEach((header, colIndex) => {
      row[header] = values[colIndex].trim();
    });
    return row;
  });
}
