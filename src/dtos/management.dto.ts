import { UserRole } from '../auth/roles';

export type RoomStatus = 'OPERATIVO' | 'MANTENIMIENTO' | 'INACTIVO';
export type EquipmentStatus = 'OPERATIVO' | 'MANTENIMIENTO' | 'FUERA_DE_SERVICIO';
export type EquipmentType =
  | 'COMPUTADOR'
  | 'MOUSE'
  | 'TECLADO'
  | 'CARGADOR'
  | 'TELEVISOR'
  | 'CONTROL_TV';
export type IncidentPriority = 'BAJA' | 'MEDIA' | 'ALTA';
export type IncidentStatus = 'PENDIENTE' | 'EN_PROCESO' | 'RESUELTA';

export interface CreateManagedUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
  password: string;
}

export interface UpdateManagedUserDTO {
  rol?: UserRole;
  activo?: boolean;
  password?: string;
}

export interface CreateRoomDTO {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado?: RoomStatus;
}

export interface UpdateRoomDTO {
  nombre?: string;
  bloque?: string;
  capacidadPcs?: number;
  estado?: RoomStatus;
}

export interface CreateEquipmentDTO {
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado?: EquipmentStatus;
}

export interface UpdateEquipmentDTO {
  roomId?: string;
  estado?: EquipmentStatus;
}

export interface CreateIncidentDTO {
  equipmentId?: string;
  roomId?: string;
  reportedBy: string;
  descripcion: string;
  prioridad: IncidentPriority;
}

export interface UpdateIncidentDTO {
  estado: IncidentStatus;
}
