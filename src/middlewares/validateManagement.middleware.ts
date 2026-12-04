import { NextFunction, Request, Response } from 'express';
import { isUserRole } from '../auth/roles';
import {
  CreateEquipmentDTO,
  CreateIncidentDTO,
  CreateManagedUserDTO,
  CreateRoomDTO,
  EquipmentStatus,
  EquipmentType,
  IncidentPriority,
  IncidentStatus,
  RoomStatus,
  UpdateEquipmentDTO,
  UpdateIncidentDTO,
  UpdateManagedUserDTO,
  UpdateRoomDTO
} from '../dtos/management.dto';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const roomStatuses: readonly RoomStatus[] = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'];
const equipmentStatuses: readonly EquipmentStatus[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'FUERA_DE_SERVICIO'
];
const equipmentTypes: readonly EquipmentType[] = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
];
const incidentPriorities: readonly IncidentPriority[] = ['BAJA', 'MEDIA', 'ALTA'];
const incidentStatuses: readonly IncidentStatus[] = ['PENDIENTE', 'EN_PROCESO', 'RESUELTA'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasOnlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).every((key) => keys.includes(key));
const isNonEmptyString = (value: unknown, maximum = 255): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maximum;
const isUuid = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value);
const isIntegerAtLeast = (value: unknown, minimum: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= minimum;
const isOneOf = <T extends string>(value: unknown, options: readonly T[]): value is T =>
  typeof value === 'string' && options.includes(value as T);

const isCreateUser = (value: unknown): value is CreateManagedUserDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['email', 'nombre', 'rol', 'password'])) return false;
  return (
    typeof value.email === 'string' &&
    value.email.length <= 255 &&
    emailPattern.test(value.email) &&
    isNonEmptyString(value.nombre, 150) &&
    isUserRole(value.rol) &&
    typeof value.password === 'string' &&
    Buffer.byteLength(value.password, 'utf8') > 0 &&
    Buffer.byteLength(value.password, 'utf8') <= 72
  );
};

const isUpdateUser = (value: unknown): value is UpdateManagedUserDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['rol', 'activo', 'password']) || Object.keys(value).length === 0) return false;
  return (
    (value.rol === undefined || isUserRole(value.rol)) &&
    (value.activo === undefined || typeof value.activo === 'boolean') &&
    (value.password === undefined ||
      (typeof value.password === 'string' &&
        Buffer.byteLength(value.password, 'utf8') > 0 &&
        Buffer.byteLength(value.password, 'utf8') <= 72))
  );
};

const isCreateRoom = (value: unknown): value is CreateRoomDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['nombre', 'bloque', 'capacidadPcs', 'estado'])) return false;
  return (
    isNonEmptyString(value.nombre, 100) &&
    isNonEmptyString(value.bloque, 50) &&
    isIntegerAtLeast(value.capacidadPcs, 0) &&
    (value.estado === undefined || isOneOf(value.estado, roomStatuses))
  );
};

const isUpdateRoom = (value: unknown): value is UpdateRoomDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['nombre', 'bloque', 'capacidadPcs', 'estado']) || Object.keys(value).length === 0) return false;
  return (
    (value.nombre === undefined || isNonEmptyString(value.nombre, 100)) &&
    (value.bloque === undefined || isNonEmptyString(value.bloque, 50)) &&
    (value.capacidadPcs === undefined || isIntegerAtLeast(value.capacidadPcs, 0)) &&
    (value.estado === undefined || isOneOf(value.estado, roomStatuses))
  );
};

const isCreateEquipment = (value: unknown): value is CreateEquipmentDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['placaSena', 'codigoActivo', 'tipo', 'roomId', 'estado'])) return false;
  return (
    isNonEmptyString(value.placaSena, 50) &&
    isNonEmptyString(value.codigoActivo, 100) &&
    isOneOf(value.tipo, equipmentTypes) &&
    isUuid(value.roomId) &&
    (value.estado === undefined || isOneOf(value.estado, equipmentStatuses))
  );
};

const isUpdateEquipment = (value: unknown): value is UpdateEquipmentDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['roomId', 'estado']) || Object.keys(value).length === 0) return false;
  return (
    (value.roomId === undefined || isUuid(value.roomId)) &&
    (value.estado === undefined || isOneOf(value.estado, equipmentStatuses))
  );
};

const isCreateIncident = (value: unknown): value is CreateIncidentDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['equipmentId', 'roomId', 'reportedBy', 'descripcion', 'prioridad'])) return false;
  const hasEquipment = value.equipmentId !== undefined;
  const hasRoom = value.roomId !== undefined;
  return (
    hasEquipment !== hasRoom &&
    (!hasEquipment || isUuid(value.equipmentId)) &&
    (!hasRoom || isUuid(value.roomId)) &&
    isUuid(value.reportedBy) &&
    isNonEmptyString(value.descripcion, 2000) &&
    isOneOf(value.prioridad, incidentPriorities)
  );
};

const isUpdateIncident = (value: unknown): value is UpdateIncidentDTO =>
  isRecord(value) &&
  Object.keys(value).length === 1 &&
  hasOnlyKeys(value, ['estado']) &&
  isOneOf(value.estado, incidentStatuses);

const validationError = (res: Response, message: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: message });
};

const withBodyValidation = <T>(
  validator: (value: unknown) => value is T,
  message: string
) => (req: Request, res: Response, next: NextFunction): void => {
  if (!validator(req.body)) {
    validationError(res, message);
    return;
  }
  next();
};

export const validateResourceId = (req: Request, res: Response, next: NextFunction): void => {
  if (!isUuid(req.params.id)) {
    validationError(res, 'El identificador debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateIncidentId = (req: Request, res: Response, next: NextFunction): void => {
  const { id } = req.params;
  if (
    typeof id !== 'string' ||
    !/^[1-9]\d*$/.test(id) ||
    id.length > 19 ||
    BigInt(id) > 9223372036854775807n
  ) {
    validationError(res, 'El identificador de la novedad debe ser un entero positivo.');
    return;
  }
  next();
};

export const validateEquipmentQuery = (req: Request, res: Response, next: NextFunction): void => {
  const { roomId } = req.query;
  if (roomId !== undefined && (typeof roomId !== 'string' || !isUuid(roomId))) {
    validationError(res, 'El filtro roomId debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateCreateUser = withBodyValidation(
  isCreateUser,
  'Debes enviar email, nombre, rol y una contraseña válida de hasta 72 bytes.'
);
export const validateUpdateUser = withBodyValidation(
  isUpdateUser,
  'Debes enviar al menos uno de los campos permitidos: rol, activo o password.'
);
export const validateCreateRoom = withBodyValidation(
  isCreateRoom,
  'Debes enviar nombre, bloque y capacidadPcs válidos.'
);
export const validateUpdateRoom = withBodyValidation(
  isUpdateRoom,
  'Debes enviar al menos un atributo válido del ambiente.'
);
export const validateCreateEquipment = withBodyValidation(
  isCreateEquipment,
  'Debes enviar placaSena, codigoActivo, tipo y roomId válidos.'
);
export const validateUpdateEquipment = withBodyValidation(
  isUpdateEquipment,
  'Debes enviar roomId o estado con valores válidos.'
);
export const validateCreateIncident = withBodyValidation(
  isCreateIncident,
  'Debes asociar la novedad a un equipo o ambiente, con reportante, descripción y prioridad válidos.'
);
export const validateUpdateIncident = withBodyValidation(
  isUpdateIncident,
  'Debes enviar únicamente un estado válido para la novedad.'
);
