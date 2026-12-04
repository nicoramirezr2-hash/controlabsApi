import { Prisma, PrismaClient } from '@prisma/client';
import { CreateIncidentDTO, IncidentPriority, IncidentStatus, UpdateIncidentDTO } from '../dtos/management.dto';
import { DomainError } from '../errors/domain.error';

export interface Incident {
  id: string;
  equipmentId: string | null;
  roomId: string | null;
  reportedBy: string;
  descripcion: string;
  prioridad: IncidentPriority;
  estado: IncidentStatus;
  createdAt: string;
}

export interface IncidentRepository {
  listIncidents(): Promise<Incident[]>;
  createIncident(input: CreateIncidentDTO): Promise<Incident>;
  updateIncident(id: string, input: UpdateIncidentDTO): Promise<Incident>;
}

const toIncident = (incident: {
  id: bigint;
  equipmentId: string | null;
  roomId: string | null;
  reportedBy: string;
  descripcion: string;
  prioridad: string;
  estado: string;
  createdAt: Date;
}): Incident => ({
  id: incident.id.toString(),
  equipmentId: incident.equipmentId,
  roomId: incident.roomId,
  reportedBy: incident.reportedBy,
  descripcion: incident.descripcion,
  prioridad: incident.prioridad as IncidentPriority,
  estado: incident.estado as IncidentStatus,
  createdAt: incident.createdAt.toISOString()
});

export class PrismaIncidentRepository implements IncidentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async listIncidents(): Promise<Incident[]> {
    const incidents = await this.database.incident.findMany({ orderBy: { createdAt: 'desc' } });
    return incidents.map(toIncident);
  }

  public async createIncident(input: CreateIncidentDTO): Promise<Incident> {
    try {
      return toIncident(await this.database.incident.create({ data: input }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  public async updateIncident(id: string, input: UpdateIncidentDTO): Promise<Incident> {
    try {
      return toIncident(await this.database.incident.update({ where: { id: BigInt(id) }, data: input }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  private rethrowKnownPersistenceError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2003') throw new DomainError('VALIDATION_ERROR', 'La referencia relacionada no existe o no puede usarse.');
      if (error.code === 'P2025') throw new DomainError('NOT_FOUND', 'No existe la incidencia solicitada.');
    }
    throw error;
  }
}
