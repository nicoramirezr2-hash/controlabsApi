import { Router } from 'express';
import { UserController } 
from '../controllers/user.controller';
import {
  validateCreateUser,
  validateUserId,
  validateUpdateUser
} from '../middlewares/validateUser.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/', authorize('ADMIN'), UserController.getAllUsers);
router.post('/', authorize('ADMIN'), validateCreateUser, UserController.createUser);
router.get('/:id', authorize('ADMIN'), validateUserId, UserController.getUserById);
router.patch('/:id', authorize('ADMIN'), validateUserId, validateUpdateUser, UserController.updatePartialUser);
router.delete('/:id', authorize('ADMIN'), validateUserId, UserController.deleteLogicalUser);

export default router;
