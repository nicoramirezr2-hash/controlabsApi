import { NextFunction, Request, Response } from 'express';
import { CreateIncidentDTO, IncidentPriority, IncidentStatus, UpdateIncidentDTO } from '../dtos/incident.dto';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const priorities: readonly IncidentPriority[] = ['BAJA', 'MEDIA', 'ALTA'];
const statuses: readonly IncidentStatus[] = ['PENDIENTE', 'EN_PROCESO', 'RESUELTA'];
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasOnlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).every((key) => keys.includes(key));
const isUuid = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value);
const validationError = (res: Response, error: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error });
};

const isCreateIncident = (value: unknown): value is CreateIncidentDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['equipmentId', 'roomId', 'reportedBy', 'descripcion', 'prioridad'])) return false;
  const hasEquipment = value.equipmentId !== undefined;
  const hasRoom = value.roomId !== undefined;
  return (
    hasEquipment !== hasRoom && (!hasEquipment || isUuid(value.equipmentId)) &&
    (!hasRoom || isUuid(value.roomId)) && isUuid(value.reportedBy) &&
    typeof value.descripcion === 'string' && value.descripcion.trim().length > 0 && value.descripcion.length <= 2000 &&
    typeof value.prioridad === 'string' && priorities.includes(value.prioridad as IncidentPriority)
  );
};

const isUpdateIncident = (value: unknown): value is UpdateIncidentDTO =>
  isRecord(value) && Object.keys(value).length === 1 && hasOnlyKeys(value, ['estado']) &&
  typeof value.estado === 'string' && statuses.includes(value.estado as IncidentStatus);

export const validateIncidentId = (req: Request, res: Response, next: NextFunction): void => {
  const { id } = req.params;
  if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id) || id.length > 19 || BigInt(id) > 9223372036854775807n) {
    validationError(res, 'El identificador de la novedad debe ser un entero positivo.');
    return;
  }
  next();
};

export const validateCreateIncident = (req: Request, res: Response, next: NextFunction): void => {
  if (!isCreateIncident(req.body)) {
    validationError(res, 'Debes asociar la novedad a un equipo o ambiente, con reportante, descripción y prioridad válidos.');
    return;
  }
  next();
};

export const validateUpdateIncident = (req: Request, res: Response, next: NextFunction): void => {
  if (!isUpdateIncident(req.body)) {
    validationError(res, 'Debes enviar únicamente un estado válido para la novedad.');
    return;
  }
  next();
};
