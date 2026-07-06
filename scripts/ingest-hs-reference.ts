/**
 * Ingest an OFFICIAL ITC-HS reference dataset (GST + BCD per HS code) into the
 * hs_reference table so the HS Code tool can show verified rates instead of
 * AI estimates.
 *
 * WHY THIS IS A SCRIPT, NOT HARDCODED DATA:
 * We never invent tariff rates. This loads a real file you download from an
 * official source, and stamps every row with that source + effective date.
 *
 * OFFICIAL SOURCES (download the schedule, export/convert to the CSV below):
 *   - CBIC Customs Tariff (BCD):   https://www.cbic.gov.in/  (Customs Tariff 2024-25)
 *   - CBIC GST Rate Finder (IGST): https://cbic-gst.gov.in/gst-goods-services-rates.html
 *   - DGFT ITC-HS Schedule (policy): https://www.dgft.gov.in/  (ITC-HS Import/Export Policy)
 *
 * CSV FORMAT (header row required):
 *   hs_code,description,gst_rate,bcd_rate,policy,effective_date
 *   61091000,"T-shirts, singlets - of cotton, knitted",5,10,Free,2024-07-01
 *
 * USAGE:
 *   npx tsx scripts/ingest-hs-reference.ts <path-to.csv> "CBIC Customs Tariff 2024-25"
 */
import fs from 'fs';
import { ingestHsReference, type HsReference } from '../src/lib/db';

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const headers = splitCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => (row[h.trim()] = (cells[i] ?? '').trim()));
    return row;
  });
}

// Minimal CSV splitter that respects double-quoted fields.
function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
    else if (c === ',' && !inQ) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

function main() {
  const [csvPath, source] = process.argv.slice(2);
  if (!csvPath || !source) {
    console.error('Usage: npx tsx scripts/ingest-hs-reference.ts <path.csv> "<source label>"');
    process.exit(1);
  }
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const records: HsReference[] = rows
    .filter((r) => r.hs_code)
    .map((r) => ({
      hs_code: r.hs_code.replace(/\D/g, ''),
      description: r.description || '',
      gst_rate: r.gst_rate ? parseFloat(r.gst_rate) : null,
      bcd_rate: r.bcd_rate ? parseFloat(r.bcd_rate) : null,
      policy: r.policy || null,
      source,
      effective_date: r.effective_date || null,
    }));
  const n = ingestHsReference(records);
  console.log(`Ingested ${n} HS reference rows from ${csvPath} (source: ${source}).`);
}

main();
