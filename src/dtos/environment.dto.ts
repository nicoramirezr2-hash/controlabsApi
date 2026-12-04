export type RoomStatus = 'OPERATIVO' | 'MANTENIMIENTO' | 'INACTIVO';

export interface CreateEnvironmentDTO {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado?: RoomStatus;
}

export interface UpdateEnvironmentDTO {
  nombre?: string;
  bloque?: string;
  capacidadPcs?: number;
  estado?: RoomStatus;
}
