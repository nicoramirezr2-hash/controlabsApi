import { Router } from 'express';
import { EnvironmentController } 
from '../controllers/environment.controller';
import {
  validateCreateRoom,
  validateResourceId,
  validateUpdateRoom
} from '../middlewares/validateManagement.middleware';

const router = Router();
router.get('/', EnvironmentController.getAllEnvironments);
router.post('/', validateCreateRoom, EnvironmentController.createEnvironment);
router.patch('/:id', validateResourceId, validateUpdateRoom, EnvironmentController.updatePartialEnvironment);

export default router;
