export type IncidentPriority = 'BAJA' | 'MEDIA' | 'ALTA';
export type IncidentStatus = 'PENDIENTE' | 'EN_PROCESO' | 'RESUELTA';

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
