import { Router } from 'express';
import { IncidentController } from '../controllers/incident.controller';
import {
  validateCreateIncident,
  validateIncidentId,
  validateUpdateIncident
} from '../middlewares/validateManagement.middleware';

const router = Router();

router.post('/', validateCreateIncident, IncidentController.createIncident);
router.get('/', IncidentController.getAllIncidents);
router.patch('/:id', validateIncidentId, validateUpdateIncident, IncidentController.updatePartialIncident);

export default router;
