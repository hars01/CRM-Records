import { parse } from 'csv-parse';
import { logger } from '../config/logger.js';

export async function parseCSVBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];
    let headers = [];
    let rowIndex = 0;

    const parser = parse({
      bom: true, // handle UTF-8 BOM from Excel exports
      trim: true,
      skip_empty_lines: true,
      relax_column_count: true, // handle ragged CSVs
      relax_quotes: true,
    });

    parser.on('readable', () => {
      let record;
      while ((record = parser.read()) !== null) {
        if (rowIndex === 0) {
          // First row = headers; normalize column names
          headers = record.map((h) =>
            h
              .trim()
              .toLowerCase()
              .replace(/\s+/g, '_')
              .replace(/[^a-z0-9_]/g, ''),
          );
        } else {
          // Build row object
          const rowObj = {};
          headers.forEach((header, i) => {
            rowObj[header] = (record[i] ?? '').trim();
          });
          rows.push(rowObj);
        }
        rowIndex++;
      }
    });

    parser.on('error', (err) => {
      logger.error('CSV parse error', { error: err.message });
      reject(new Error(`Failed to parse CSV: ${err.message}`));
    });

    parser.on('end', () => {
      logger.info(`CSV parsed: ${headers.length} columns, ${rows.length} data rows`);
      resolve({ headers, rows, totalRows: rows.length });
    });

    parser.write(buffer);
    parser.end();
  });
}
