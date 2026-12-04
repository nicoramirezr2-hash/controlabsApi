import { NextFunction, Request, Response } from 'express';
import { environmentService } from '../container';
import { CreateRoomDTO, UpdateRoomDTO } from '../dtos/management.dto';

export class EnvironmentController {
  public static getAllEnvironments = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await environmentService.listRooms() });
    } catch (error) {
      next(error);
    }
  };

  public static createEnvironment = async (
    req: Request<Record<string, string>, unknown, CreateRoomDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(201).json({ success: true, data: await environmentService.createRoom(req.body) });
    } catch (error) {
      next(error);
    }
  };

  public static updatePartialEnvironment = async (
    req: Request<{ id: string }, unknown, UpdateRoomDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await environmentService.updateRoom(req.params.id, req.body) });
    } catch (error) {
      next(error);
    }
  };
}
