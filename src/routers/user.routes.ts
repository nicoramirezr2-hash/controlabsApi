import { Router } from 'express';
import { UserController } 
from '../controllers/user.controller';
import {
  validateCreateUser,
  validateResourceId,
  validateUpdateUser
} from '../middlewares/validateManagement.middleware';

const router = Router();

router.get('/', UserController.getAllUsers);
router.post('/', validateCreateUser, UserController.createUser);
router.get('/:id', validateResourceId, UserController.getUserById);
router.patch('/:id', validateResourceId, validateUpdateUser, UserController.updatePartialUser);
router.delete('/:id', validateResourceId, UserController.deleteLogicalUser);

export default router;
