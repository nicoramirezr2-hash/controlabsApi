import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import {
  validateCreateEquipment,
  validateEquipmentQuery,
  validateResourceId,
  validateUpdateEquipment
} from '../middlewares/validateManagement.middleware';

const router = Router();

router.post('/', validateCreateEquipment, AssetController.createAsset);
router.get('/', validateEquipmentQuery, AssetController.getAssets);
router.patch('/:id', validateResourceId, validateUpdateEquipment, AssetController.updatePartialAsset);

export default router;
