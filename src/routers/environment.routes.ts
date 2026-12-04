import { Router } from 'express';
import { EnvironmentController } 
from '../controllers/environment.controller';
import {
  validateCreateEnvironment,
  validateEnvironmentId,
  validateUpdateEnvironment
} from '../middlewares/validateEnvironment.middleware';

const router = Router();
router.get('/', EnvironmentController.getAllEnvironments);
router.post('/', validateCreateEnvironment, EnvironmentController.createEnvironment);
router.patch('/:id', validateEnvironmentId, validateUpdateEnvironment, EnvironmentController.updatePartialEnvironment);

export default router;
