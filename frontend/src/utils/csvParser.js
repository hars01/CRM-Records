import Papa from 'papaparse';

export function parseCSVFile(file) {
  return new Promise((resolve) => {
    const errors = [];

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      trimHeaders: true,
      transform: (value) => value.trim(),
      error: (err) => {
        errors.push(err.message);
      },
      complete: (results) => {
        // Normalize headers
        const rawHeaders = results.meta.fields ?? [];
        const headers = rawHeaders.map((h) =>
          h
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '_')
            .replace(/[^a-z0-9_]/g, ''),
        );

        // Remap rows with normalized headers
        const rows = results.data.map((row) => {
          const normalized = {};
          rawHeaders.forEach((rawHeader, i) => {
            const normalizedKey = headers[i];
            normalized[normalizedKey] = String(row[rawHeader] ?? '').trim();
          });
          return normalized;
        });

        // Collect parse errors
        results.errors.forEach((err) => {
          errors.push(`Row ${err.row}: ${err.message}`);
        });

        resolve({
          headers,
          rows,
          totalRows: rows.length,
          errors,
        });
      },
    });
  });
}

export function validateCSVFile(file, maxMB = 5) {
  const isCSV =
    file.type === 'text/csv' ||
    file.type === 'application/csv' ||
    file.name.toLowerCase().endsWith('.csv');

  if (!isCSV) {
    return { valid: false, error: 'Only .csv files are supported.' };
  }

  const sizeMB = file.size / 1024 / 1024;
  if (sizeMB > maxMB) {
    return {
      valid: false,
      error: `File is ${sizeMB.toFixed(1)}MB. Maximum allowed size is ${maxMB}MB.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'File appears to be empty.' };
  }

  return { valid: true };
}
