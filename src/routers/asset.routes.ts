import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import {
  validateAssetId,
  validateAssetQuery,
  validateCreateAsset,
  validateUpdateAsset
} from '../middlewares/validateAsset.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.post('/', authorize('ADMIN'), validateCreateAsset, AssetController.createAsset);
router.get('/', authorize('ADMIN', 'INSTRUCTOR', 'GUARDA'), validateAssetQuery, AssetController.getAssets);
router.patch('/:id', authorize('ADMIN', 'GUARDA'), validateAssetId, validateUpdateAsset, AssetController.updatePartialAsset);

export default router;
