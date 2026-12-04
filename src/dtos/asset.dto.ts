export type EquipmentStatus = 'OPERATIVO' | 'MANTENIMIENTO' | 'FUERA_DE_SERVICIO';
export type EquipmentType =
  | 'COMPUTADOR'
  | 'MOUSE'
  | 'TECLADO'
  | 'CARGADOR'
  | 'TELEVISOR'
  | 'CONTROL_TV';

export interface CreateAssetDTO {
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado?: EquipmentStatus;
}

export interface UpdateAssetDTO {
  roomId?: string;
  estado?: EquipmentStatus;
}
