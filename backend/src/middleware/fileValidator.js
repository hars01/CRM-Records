import { config } from '../config/index.js';
import { createError } from './errorHandler.js';

const ALLOWED_MIME_TYPES = ['text/csv', 'application/csv', 'text/plain', 'application/octet-stream'];
const ALLOWED_EXTENSIONS = ['.csv'];
const MAX_FILE_SIZE = config.MAX_FILE_SIZE_MB * 1024 * 1024;

export function fileValidator(req, _res, next) {
  try {
    if (!req.file) {
      return next(createError('No file uploaded. Please attach a CSV file.', 400));
    }

    const file = req.file;

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return next(
        createError(
          `File too large. Maximum allowed size is ${config.MAX_FILE_SIZE_MB}MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`,
          400,
        ),
      );
    }

    // Check file size is not zero
    if (file.size === 0) {
      return next(createError('File is empty. Please upload a valid CSV file.', 400));
    }

    // Check extension
    const originalName = file.originalname.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => originalName.endsWith(ext));
    if (!hasValidExt) {
      return next(createError('Invalid file type. Only .csv files are allowed.', 400));
    }

    // Validate content (sniff first 512 bytes for CSV-like content)
    const preview = file.buffer.slice(0, 512).toString('utf-8');
    const lines = preview.split('\n').filter((l) => l.trim().length > 0);
    if (lines.length === 0) {
      return next(createError('File appears to be empty or malformed.', 400));
    }

    next();
  } catch (err) {
    next(err);
  }
}
