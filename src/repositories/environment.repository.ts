import { Prisma, PrismaClient } from '@prisma/client';
import { CreateRoomDTO, RoomStatus, UpdateRoomDTO } from '../dtos/management.dto';
import { DomainError } from '../errors/domain.error';

export interface Room {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: RoomStatus;
}

export interface EnvironmentRepository {
  listRooms(): Promise<Room[]>;
  createRoom(input: CreateRoomDTO): Promise<Room>;
  updateRoom(id: string, input: UpdateRoomDTO): Promise<Room>;
}

const toRoom = (room: { id: string; nombre: string; bloque: string; capacidadPcs: number; estado: string }): Room => ({
  ...room,
  estado: room.estado as RoomStatus
});

export class PrismaEnvironmentRepository implements EnvironmentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async listRooms(): Promise<Room[]> {
    const rooms = await this.database.room.findMany({ orderBy: { nombre: 'asc' } });
    return rooms.map(toRoom);
  }

  public async createRoom(input: CreateRoomDTO): Promise<Room> {
    try {
      return toRoom(await this.database.room.create({ data: input }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  public async updateRoom(id: string, input: UpdateRoomDTO): Promise<Room> {
    try {
      return toRoom(await this.database.room.update({ where: { id }, data: input }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  private rethrowKnownPersistenceError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new DomainError('CONFLICT', 'Ya existe un ambiente con el nombre enviado.');
      if (error.code === 'P2025') throw new DomainError('NOT_FOUND', 'No existe el ambiente solicitado.');
    }
    throw error;
  }
}
