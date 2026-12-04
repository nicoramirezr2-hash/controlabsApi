import { NextFunction, Request, Response } from 'express';
import { environmentService } from '../container';
import { CreateEnvironmentDTO, UpdateEnvironmentDTO } from '../dtos/environment.dto';

export class EnvironmentController {
  public static getAllEnvironments = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await environmentService.listRooms() });
    } catch (error) {
      next(error);
    }
  };

  public static createEnvironment = async (
    req: Request<Record<string, string>, unknown, CreateEnvironmentDTO>,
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
    req: Request<{ id: string }, unknown, UpdateEnvironmentDTO>,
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
