import { NextFunction, Request, Response } from 'express';
import { CreateAssetDTO, EquipmentStatus, EquipmentType, UpdateAssetDTO } from '../dtos/asset.dto';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statuses: readonly EquipmentStatus[] = ['OPERATIVO', 'MANTENIMIENTO', 'FUERA_DE_SERVICIO'];
const types: readonly EquipmentType[] = ['COMPUTADOR', 'MOUSE', 'TECLADO', 'CARGADOR', 'TELEVISOR', 'CONTROL_TV'];
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasOnlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).every((key) => keys.includes(key));
const isUuid = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value);
const isText = (value: unknown, maximum: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maximum;
const validationError = (res: Response, error: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error });
};

const isCreateAsset = (value: unknown): value is CreateAssetDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['placaSena', 'codigoActivo', 'tipo', 'roomId', 'estado'])) return false;
  return (
    isText(value.placaSena, 50) && isText(value.codigoActivo, 100) &&
    typeof value.tipo === 'string' && types.includes(value.tipo as EquipmentType) && isUuid(value.roomId) &&
    (value.estado === undefined || (typeof value.estado === 'string' && statuses.includes(value.estado as EquipmentStatus)))
  );
};

const isUpdateAsset = (value: unknown): value is UpdateAssetDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['roomId', 'estado']) || Object.keys(value).length === 0) return false;
  return (
    (value.roomId === undefined || isUuid(value.roomId)) &&
    (value.estado === undefined || (typeof value.estado === 'string' && statuses.includes(value.estado as EquipmentStatus)))
  );
};

export const validateAssetId = (req: Request, res: Response, next: NextFunction): void => {
  if (typeof req.params.id !== 'string' || !uuidPattern.test(req.params.id)) {
    validationError(res, 'El identificador debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateAssetQuery = (req: Request, res: Response, next: NextFunction): void => {
  const { roomId } = req.query;
  if (roomId !== undefined && !isUuid(roomId)) {
    validationError(res, 'El filtro roomId debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateCreateAsset = (req: Request, res: Response, next: NextFunction): void => {
  if (!isCreateAsset(req.body)) {
    validationError(res, 'Debes enviar placaSena, codigoActivo, tipo y roomId válidos.');
    return;
  }
  next();
};

export const validateUpdateAsset = (req: Request, res: Response, next: NextFunction): void => {
  if (!isUpdateAsset(req.body)) {
    validationError(res, 'Debes enviar roomId o estado con valores válidos.');
    return;
  }
  next();
};
