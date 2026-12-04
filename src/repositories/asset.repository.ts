import { Prisma, PrismaClient } from '@prisma/client';
import { CreateEquipmentDTO, EquipmentStatus, EquipmentType, UpdateEquipmentDTO } from '../dtos/management.dto';
import { DomainError } from '../errors/domain.error';

export interface Equipment {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado: EquipmentStatus;
}

export interface AssetRepository {
  listEquipment(roomId?: string): Promise<Equipment[]>;
  createEquipment(input: CreateEquipmentDTO): Promise<Equipment>;
  updateEquipment(id: string, input: UpdateEquipmentDTO): Promise<Equipment>;
}

const toEquipment = (equipment: {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: string;
  roomId: string;
  estado: string;
}): Equipment => ({
  ...equipment,
  tipo: equipment.tipo as EquipmentType,
  estado: equipment.estado as EquipmentStatus
});

export class PrismaAssetRepository implements AssetRepository {
  constructor(private readonly database: PrismaClient) {}

  public async listEquipment(roomId?: string): Promise<Equipment[]> {
    const equipment = await this.database.equipment.findMany({
      where: roomId ? { roomId } : undefined,
      orderBy: { codigoActivo: 'asc' }
    });
    return equipment.map(toEquipment);
  }

  public async createEquipment(input: CreateEquipmentDTO): Promise<Equipment> {
    try {
      return toEquipment(await this.database.equipment.create({ data: input }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  public async updateEquipment(id: string, input: UpdateEquipmentDTO): Promise<Equipment> {
    try {
      return toEquipment(await this.database.equipment.update({ where: { id }, data: input }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  private rethrowKnownPersistenceError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new DomainError('CONFLICT', 'Ya existe un equipo con los identificadores enviados.');
      if (error.code === 'P2003') throw new DomainError('VALIDATION_ERROR', 'El ambiente relacionado no existe o no puede usarse.');
      if (error.code === 'P2025') throw new DomainError('NOT_FOUND', 'No existe el equipo solicitado.');
    }
    throw error;
  }
}
