import { NextFunction, Request, Response } from 'express';
import { assetService } from '../container';
import { CreateEquipmentDTO, UpdateEquipmentDTO } from '../dtos/management.dto';

export class AssetController {
  public static createAsset = async (
    req: Request<Record<string, string>, unknown, CreateEquipmentDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(201).json({ success: true, data: await assetService.createEquipment(req.body) });
    } catch (error) {
      next(error);
    }
  };

  public static getAssets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const roomId = typeof req.query.roomId === 'string' ? req.query.roomId : undefined;
      res.status(200).json({ success: true, data: await assetService.listEquipment(roomId) });
    } catch (error) {
      next(error);
    }
  };

  public static updatePartialAsset = async (
    req: Request<{ id: string }, unknown, UpdateEquipmentDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await assetService.updateEquipment(req.params.id, req.body) });
    } catch (error) {
      next(error);
    }
  };
}
