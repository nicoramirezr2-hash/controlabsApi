import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import {
  validateAssetId,
  validateAssetQuery,
  validateCreateAsset,
  validateUpdateAsset
} from '../middlewares/validateAsset.middleware';

const router = Router();

router.post('/', validateCreateAsset, AssetController.createAsset);
router.get('/', validateAssetQuery, AssetController.getAssets);
router.patch('/:id', validateAssetId, validateUpdateAsset, AssetController.updatePartialAsset);

export default router;
