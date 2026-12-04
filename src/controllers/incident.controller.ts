import { NextFunction, Request, Response } from 'express';
import { incidentService } from '../container';
import { CreateIncidentDTO, UpdateIncidentDTO } from '../dtos/management.dto';

export class IncidentController {
  public static createIncident = async (
    req: Request<Record<string, string>, unknown, CreateIncidentDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(201).json({ success: true, data: await incidentService.createIncident(req.body) });
    } catch (error) {
      next(error);
    }
  };

  public static getAllIncidents = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await incidentService.listIncidents() });
    } catch (error) {
      next(error);
    }
  };

  public static updatePartialIncident = async (
    req: Request<{ id: string }, unknown, UpdateIncidentDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await incidentService.updateIncident(req.params.id, req.body) });
    } catch (error) {
      next(error);
    }
  };
}
