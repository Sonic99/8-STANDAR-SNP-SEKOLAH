export interface CsvColumn<T> {
  header: string;
  key: keyof T;
}

function escapeCsvCell(val: unknown): string {
  const s = val == null ? '' : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportToCsv<T>(
  filename: string,
  columns: CsvColumn<T>[],
  rows: T[]
): void {
  const headerLine = columns.map((c) => escapeCsvCell(c.header)).join(',');
  const dataLines = rows.map((row) =>
    columns.map((c) => escapeCsvCell(row[c.key])).join(',')
  );
  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadCsvTemplate<T>(
  filename: string,
  columns: CsvColumn<T>[],
  sampleRow?: Partial<T>
): void {
  const headerLine = columns.map((c) => escapeCsvCell(c.header)).join(',');
  const lines = [headerLine];
  if (sampleRow) {
    lines.push(
      columns.map((c) => escapeCsvCell(sampleRow[c.key] ?? '')).join(',')
    );
  }
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Parses an RFC-4180 CSV string (supporting BOM, comma or semicolon delimiter, quoted newlines).
 */
export function parseCsvText(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/)[0] || '';
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v !== '')) rows.push(row);
  }

  return rows;
}

export function mapCsvRows<T>(
  rawText: string,
  columns: CsvColumn<T>[]
): Record<string, string>[] {
  const matrix = parseCsvText(rawText);
  if (matrix.length < 2) return [];
  const headers = matrix[0].map((h) => h.toLowerCase());

  const colIndexToKey: Record<number, string> = {};
  headers.forEach((h, idx) => {
    const matched = columns.find(
      (c) =>
        c.header.toLowerCase() === h || String(c.key).toLowerCase() === h
    );
    if (matched) colIndexToKey[idx] = String(matched.key);
  });

  // Fallback positional mapping if headers matched at least 1 or none
  if (Object.keys(colIndexToKey).length === 0) {
    columns.forEach((c, idx) => {
      if (idx < headers.length) colIndexToKey[idx] = String(c.key);
    });
  }

  return matrix.slice(1).map((cells) => {
    const obj: Record<string, string> = {};
    Object.entries(colIndexToKey).forEach(([idxStr, key]) => {
      const idx = Number(idxStr);
      obj[key] = cells[idx] ?? '';
    });
    return obj;
  });
}
