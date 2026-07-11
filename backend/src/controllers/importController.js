import { parseCSVBuffer } from '../services/csvService.js';
import { extractCRMFields } from '../services/mappingService.js';
import { createError } from '../middleware/errorHandler.js';
import { logger } from '../config/logger.js';

export async function uploadAndProcess(req, res, next) {
  try {
    if (!req.file) {
      return next(createError('No file provided', 400));
    }

    logger.info(`Processing upload: ${req.file.originalname} (${req.file.size} bytes)`);

    // Step 1: Parse CSV
    const parsedCsv = await parseCSVBuffer(req.file.buffer);

    if (parsedCsv.totalRows === 0) {
      return next(createError('CSV file contains no data rows. Please check the file and try again.', 400));
    }

    if (parsedCsv.headers.length === 0) {
      return next(createError('CSV file has no headers. Ensure the first row contains column names.', 400));
    }

    logger.info(`CSV parsed: ${parsedCsv.headers.length} columns, ${parsedCsv.totalRows} rows`);

    // Step 2: AI-powered field mapping
    const result = await extractCRMFields(parsedCsv);

    // Step 3: Save to Database
    const { Lead } = await import('../models/Lead.js');
    
    if (result.records.length > 0) {
      const leadsToInsert = result.records.map(record => ({
        name: record.name || `${record.firstName} ${record.lastName}`.trim() || 'Unknown',
        email: record.email,
        phone: record.phone,
        status: 'NEW',
        notes: record.notes,
        dynamicFields: record.customFields || {},
      }));
      
      const insertedLeads = await Lead.insertMany(leadsToInsert);
      logger.info(`Saved ${insertedLeads.length} leads to database`);
      
      // Update result records with the saved ones (including IDs)
      result.records = insertedLeads;
    }

    // Step 3: Return structured response
    res.status(200).json({
      success: true,
      data: {
        records: result.records,
        totalImported: result.totalImported,
        totalSkipped: result.totalSkipped,
        skippedRows: result.skippedRows,
        processingTime: result.processingTime,
        originalHeaders: parsedCsv.headers,
        originalTotalRows: parsedCsv.totalRows,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function previewCSV(req, res, next) {
  try {
    if (!req.file) {
      return next(createError('No file provided', 400));
    }

    const parsedCsv = await parseCSVBuffer(req.file.buffer);

    res.status(200).json({
      success: true,
      data: {
        headers: parsedCsv.headers,
        rows: parsedCsv.rows.slice(0, 100), // preview first 100 rows
        totalRows: parsedCsv.totalRows,
        previewRows: Math.min(100, parsedCsv.totalRows),
      },
    });
  } catch (err) {
    next(err);
  }
}
