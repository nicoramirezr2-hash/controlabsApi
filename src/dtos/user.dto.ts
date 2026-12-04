import { UserRole } from '../auth/roles';

export interface CreateUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
  password: string;
}

export interface UpdateUserDTO {
  rol?: UserRole;
  activo?: boolean;
  password?: string;
}
