import { NextFunction, Request, Response } from 'express';
import { CreateEnvironmentDTO, RoomStatus, UpdateEnvironmentDTO } from '../dtos/environment.dto';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statuses: readonly RoomStatus[] = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'];
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasOnlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).every((key) => keys.includes(key));
const isText = (value: unknown, maximum: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maximum;
const isRoomStatus = (value: unknown): value is RoomStatus =>
  typeof value === 'string' && statuses.includes(value as RoomStatus);
const validationError = (res: Response, error: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error });
};

const isCreateEnvironment = (value: unknown): value is CreateEnvironmentDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['nombre', 'bloque', 'capacidadPcs', 'estado'])) return false;
  return (
    isText(value.nombre, 100) && isText(value.bloque, 50) &&
    typeof value.capacidadPcs === 'number' && Number.isInteger(value.capacidadPcs) && value.capacidadPcs >= 0 &&
    (value.estado === undefined || isRoomStatus(value.estado))
  );
};

const isUpdateEnvironment = (value: unknown): value is UpdateEnvironmentDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['nombre', 'bloque', 'capacidadPcs', 'estado']) || Object.keys(value).length === 0) return false;
  return (
    (value.nombre === undefined || isText(value.nombre, 100)) &&
    (value.bloque === undefined || isText(value.bloque, 50)) &&
    (value.capacidadPcs === undefined || (typeof value.capacidadPcs === 'number' && Number.isInteger(value.capacidadPcs) && value.capacidadPcs >= 0)) &&
    (value.estado === undefined || isRoomStatus(value.estado))
  );
};

export const validateEnvironmentId = (req: Request, res: Response, next: NextFunction): void => {
  if (typeof req.params.id !== 'string' || !uuidPattern.test(req.params.id)) {
    validationError(res, 'El identificador debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateCreateEnvironment = (req: Request, res: Response, next: NextFunction): void => {
  if (!isCreateEnvironment(req.body)) {
    validationError(res, 'Debes enviar nombre, bloque y capacidadPcs válidos.');
    return;
  }
  next();
};

export const validateUpdateEnvironment = (req: Request, res: Response, next: NextFunction): void => {
  if (!isUpdateEnvironment(req.body)) {
    validationError(res, 'Debes enviar al menos un atributo válido del ambiente.');
    return;
  }
  next();
};
