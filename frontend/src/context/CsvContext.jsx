'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

const CsvContext = createContext(null);

export function CsvProvider({ children }) {
  const [file, setFile] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [rows, setRows] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [parsedRecords, setParsedRecords] = useState([]);
  const [skippedRows, setSkippedRows] = useState([]);
  const [importStats, setImportStats] = useState(null);

  const setCsvData = useCallback(
    (newHeaders, newRows, newTotal) => {
      setHeaders(newHeaders);
      setRows(newRows);
      setTotalRows(newTotal);
    },
    [],
  );

  const setImportResults = useCallback(
    (records, skipped, stats) => {
      setParsedRecords(records);
      setSkippedRows(skipped);
      setImportStats(stats);
    },
    [],
  );

  const reset = useCallback(() => {
    setFile(null);
    setHeaders([]);
    setRows([]);
    setTotalRows(0);
    setParsedRecords([]);
    setSkippedRows([]);
    setImportStats(null);
  }, []);

  return (
    <CsvContext.Provider
      value={{
        file,
        setFile,
        headers,
        rows,
        totalRows,
        setCsvData,
        parsedRecords,
        skippedRows,
        importStats,
        setImportResults,
        reset,
      }}
    >
      {children}
    </CsvContext.Provider>
  );
}

export function useCsv() {
  const ctx = useContext(CsvContext);
  if (!ctx) {
    throw new Error('useCsv must be used within a CsvProvider');
  }
  return ctx;
}
