import { NextFunction, Request, Response } from 'express';
import { userService } from '../container';
import { CreateManagedUserDTO, UpdateManagedUserDTO } from '../dtos/management.dto';

export class UserController {
  public static getAllUsers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await userService.listUsers() });
    } catch (error) {
      next(error);
    }
  };

  public static createUser = async (
    req: Request<Record<string, string>, unknown, CreateManagedUserDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(201).json({ success: true, data: await userService.createUser(req.body) });
    } catch (error) {
      next(error);
    }
  };

  public static getUserById = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await userService.getUserById(req.params.id) });
    } catch (error) {
      next(error);
    }
  };

  public static updatePartialUser = async (
    req: Request<{ id: string }, unknown, UpdateManagedUserDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await userService.updateUser(req.params.id, req.body) });
    } catch (error) {
      next(error);
    }
  };

  public static deleteLogicalUser = async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(200).json({ success: true, data: await userService.deactivateUser(req.params.id) });
    } catch (error) {
      next(error);
    }
  };
}
