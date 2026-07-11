import { Router } from 'express';
import { 
  createLead, 
  getLeads, 
  getLeadById, 
  updateLead, 
  deleteLead,
  bulkImportLeads 
} from '../controllers/leadController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', authorize('OWNER', 'MANAGER'), createLead);
router.get('/', getLeads);
router.post('/bulk', authorize('OWNER', 'MANAGER'), bulkImportLeads);
router.get('/:id', getLeads); // Reusing getLeads or keep getLeadById
router.put('/:id', updateLead);
router.delete('/:id', authorize('OWNER', 'MANAGER'), deleteLead);

export { router as leadRoutes };
