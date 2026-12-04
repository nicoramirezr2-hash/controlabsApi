import { Router } from 'express';
import { UserController } 
from '../controllers/user.controller';
import {
  validateCreateUser,
  validateUserId,
  validateUpdateUser
} from '../middlewares/validateUser.middleware';

const router = Router();

router.get('/', UserController.getAllUsers);
router.post('/', validateCreateUser, UserController.createUser);
router.get('/:id', validateUserId, UserController.getUserById);
router.patch('/:id', validateUserId, validateUpdateUser, UserController.updatePartialUser);
router.delete('/:id', validateUserId, UserController.deleteLogicalUser);

export default router;
