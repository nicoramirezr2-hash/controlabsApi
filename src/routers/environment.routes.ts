import { Router } from 'express';
import { EnvironmentController } 
from '../controllers/environment.controller';
import {
  validateCreateEnvironment,
  validateEnvironmentId,
  validateUpdateEnvironment
} from '../middlewares/validateEnvironment.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', authorize('ADMIN', 'INSTRUCTOR', 'GUARDA'), EnvironmentController.getAllEnvironments);
router.post('/', authorize('ADMIN'), validateCreateEnvironment, EnvironmentController.createEnvironment);
router.patch('/:id', authorize('ADMIN'), validateEnvironmentId, validateUpdateEnvironment, EnvironmentController.updatePartialEnvironment);

export default router;
