import { Router } from 'express';
import { createCRMField, getCRMFields, updateCRMField, deleteCRMField } from '../controllers/crmFieldController.js';

const router = Router();

router.post('/', createCRMField);
router.get('/', getCRMFields);
router.put('/:id', updateCRMField);
router.delete('/:id', deleteCRMField);

export { router as crmFieldRoutes };
