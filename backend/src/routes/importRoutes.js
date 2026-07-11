import { Router } from 'express';
import multer from 'multer';
import { uploadAndProcess, previewCSV } from '../controllers/importController.js';
import { fileValidator } from '../middleware/fileValidator.js';
import { config } from '../config/index.js';

const router = Router();

// Multer: store files in memory (max 5MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.MAX_FILE_SIZE_MB * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype.includes('csv') ||
      file.mimetype.includes('text') ||
      file.mimetype === 'application/octet-stream'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

router.post(
  '/',
  upload.single('file'),
  fileValidator,
  uploadAndProcess,
);

router.post(
  '/preview',
  upload.single('file'),
  fileValidator,
  previewCSV,
);

export { router as importRoutes };
