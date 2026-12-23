/**
 * REPORT EXPORT FILES — what Books' Export menu downloads (zohobooks_web
 * export-report-btn.hbs → reports-export-preference): CSV, XLS (Microsoft
 * Excel 1997-2004 Compatible) and XLSX (Microsoft Excel). PDF goes through the
 * print path (PrintArea). Built in the browser with no dependencies:
 *  · CSV — RFC 4180 quoting;
 *  · XLS — SpreadsheetML 2003, which Excel opens as a workbook;
 *  · XLSX — a real Office Open XML package: the minimal parts zipped with the
 *    STORE method (no compression, so no deflate is needed), CRC-32 included.
 * Numbers that read as amounts ("11,000.00", "-10,000.00") are written as
 * numbers; everything else as text. Section and total rows are bold.
 */

export interface ExportTable {
  title: string;
  /** Lines above the table — the org, the title, the basis, the period. */
  heading: string[];
  columns: string[];
  rows: { cells: string[]; bold?: boolean }[];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const asNumber = (s: string) => {
  const t = s.trim();
  return /^-?[\d,]+(\.\d+)?$/.test(t) && /\d/.test(t) ? Number(t.replace(/,/g, '')) : null;
};

export function toCsv(t: ExportTable): string {
  const lines = [...t.heading.map((h) => [h]), [], t.columns, ...t.rows.map((r) => r.cells)];
  return lines.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
}

export function toSpreadsheetMl(t: ExportTable): string {
  const cell = (v: string, bold: boolean) => {
    const n = asNumber(v);
    const style = bold ? ' ss:StyleID="b"' : '';
    return n === null
      ? `<Cell${style}><Data ss:Type="String">${esc(v)}</Data></Cell>`
      : `<Cell${style}><Data ss:Type="Number">${n}</Data></Cell>`;
  };
  const row = (cells: string[], bold = false) => `<Row>${cells.map((c) => cell(c, bold)).join('')}</Row>`;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?mso-application progid="Excel.Sheet"?>',
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
    '<Styles><Style ss:ID="b"><Font ss:Bold="1"/></Style></Styles>',
    `<Worksheet ss:Name="${esc(t.title.slice(0, 31))}"><Table>`,
    ...t.heading.map((h) => row([h], true)),
    '<Row/>',
    row(t.columns, true),
    ...t.rows.map((r) => row(r.cells, Boolean(r.bold))),
    '</Table></Worksheet></Workbook>',
  ].join('');
}

/* ── XLSX: a STORE-method zip of the minimal SpreadsheetML parts ──────────── */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
const crc32 = (bytes: Uint8Array) => {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function zipStore(files: { name: string; data: string }[]): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = enc.encode(f.data);
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(8, 0, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(new Uint8Array(local.buffer), name, data);
    const dir = new DataView(new ArrayBuffer(46));
    dir.setUint32(0, 0x02014b50, true);
    dir.setUint16(4, 20, true);
    dir.setUint16(6, 20, true);
    dir.setUint32(16, crc, true);
    dir.setUint32(20, data.length, true);
    dir.setUint32(24, data.length, true);
    dir.setUint16(28, name.length, true);
    dir.setUint32(42, offset, true);
    central.push(new Uint8Array(dir.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const centralSize = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of all) { out.set(p, at); at += p.length; }
  return out;
}

const colName = (i: number) => {
  let s = '';
  let n = i + 1;
  while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
  return s;
};

export function toXlsx(t: ExportTable): Uint8Array {
  const all = [...t.heading.map((h) => ({ cells: [h], bold: true })), { cells: [] as string[], bold: false }, { cells: t.columns, bold: true }, ...t.rows];
  const sheetRows = all.map((r, ri) => {
    const cells = r.cells.map((v, ci) => {
      const ref = `${colName(ci)}${ri + 1}`;
      const s = r.bold ? ' s="1"' : '';
      const n = asNumber(v);
      return n === null
        ? `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${esc(v)}</t></is></c>`
        : `<c r="${ref}"${s}><v>${n}</v></c>`;
    }).join('');
    return `<row r="${ri + 1}">${cells}</row>`;
  }).join('');
  const files = [
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${esc(t.title.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>' },
    { name: 'xl/worksheets/sheet1.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>` },
  ];
  return zipStore(files);
}

/** Save bytes or text as a file in the browser. */
export function download(name: string, data: string | Uint8Array, type: string) {
  const blob = new Blob([typeof data === 'string' ? data : data.slice().buffer], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const EXPORT_TYPES = {
  pdf: { label: 'PDF', menu: 'PDF', ext: 'pdf', mime: 'application/pdf' },
  xlsx: { label: 'XLSX', menu: 'XLSX (Microsoft Excel)', ext: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  xls: { label: 'XLS', menu: 'XLS (Microsoft Excel 1997-2004 Compatible)', ext: 'xls', mime: 'application/vnd.ms-excel' },
  csv: { label: 'CSV', menu: 'CSV (Comma Separated Value)', ext: 'csv', mime: 'text/csv' },
} as const;
export type ExportFormat = keyof typeof EXPORT_TYPES;
