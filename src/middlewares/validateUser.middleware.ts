import { NextFunction, Request, Response } from 'express';
import { isUserRole } from '../auth/roles';
import { CreateUserDTO, UpdateUserDTO } from '../dtos/user.dto';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasOnlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(value).every((key) => keys.includes(key));
const validationError = (res: Response, error: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error });
};

const isCreateUser = (value: unknown): value is CreateUserDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['email', 'nombre', 'rol', 'password'])) return false;
  return (
    typeof value.email === 'string' && value.email.length <= 255 && emailPattern.test(value.email) &&
    typeof value.nombre === 'string' && value.nombre.trim().length > 0 && value.nombre.length <= 150 &&
    isUserRole(value.rol) && typeof value.password === 'string' &&
    Buffer.byteLength(value.password, 'utf8') > 0 && Buffer.byteLength(value.password, 'utf8') <= 72
  );
};

const isUpdateUser = (value: unknown): value is UpdateUserDTO => {
  if (!isRecord(value) || !hasOnlyKeys(value, ['rol', 'activo', 'password']) || Object.keys(value).length === 0) return false;
  return (
    (value.rol === undefined || isUserRole(value.rol)) &&
    (value.activo === undefined || typeof value.activo === 'boolean') &&
    (value.password === undefined || (typeof value.password === 'string' &&
      Buffer.byteLength(value.password, 'utf8') > 0 && Buffer.byteLength(value.password, 'utf8') <= 72))
  );
};

export const validateUserId = (req: Request, res: Response, next: NextFunction): void => {
  if (typeof req.params.id !== 'string' || !uuidPattern.test(req.params.id)) {
    validationError(res, 'El identificador debe ser un UUID válido.');
    return;
  }
  next();
};

export const validateCreateUser = (req: Request, res: Response, next: NextFunction): void => {
  if (!isCreateUser(req.body)) {
    validationError(res, 'Debes enviar email, nombre, rol y una contraseña válida de hasta 72 bytes.');
    return;
  }
  next();
};

export const validateUpdateUser = (req: Request, res: Response, next: NextFunction): void => {
  if (!isUpdateUser(req.body)) {
    validationError(res, 'Debes enviar al menos uno de los campos permitidos: rol, activo o password.');
    return;
  }
  next();
};
