import { Router } from 'express';
import { IncidentController } from '../controllers/incident.controller';
import {
  validateCreateIncident,
  validateIncidentId,
  validateUpdateIncident
} from '../middlewares/validateIncident.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.post('/', authorize('ADMIN', 'INSTRUCTOR', 'GUARDA'), validateCreateIncident, IncidentController.createIncident);
router.get('/', authorize('ADMIN', 'INSTRUCTOR', 'GUARDA'), IncidentController.getAllIncidents);
router.patch('/:id', authorize('ADMIN', 'GUARDA'), validateIncidentId, validateUpdateIncident, IncidentController.updatePartialIncident);

export default router;
