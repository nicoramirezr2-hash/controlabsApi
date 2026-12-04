import { Prisma, PrismaClient } from '@prisma/client';
import { UserRole } from '../auth/roles';
import { UpdateManagedUserDTO } from '../dtos/management.dto';
import { DomainError } from '../errors/domain.error';

export interface ManagedUser {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  createdAt: string;
}

export interface UserRepository {
  listUsers(): Promise<ManagedUser[]>;
  createUser(input: { email: string; nombre: string; rol: UserRole; passwordHash: string }): Promise<ManagedUser>;
  findUserById(id: string): Promise<ManagedUser | null>;
  updateUser(id: string, input: UpdateManagedUserDTO & { passwordHash?: string }): Promise<ManagedUser>;
  deactivateUser(id: string): Promise<ManagedUser>;
}

const toManagedUser = (user: { id: string; email: string; nombre: string; rol: string; activo: boolean; createdAt: Date }): ManagedUser => ({
  id: user.id,
  email: user.email,
  nombre: user.nombre,
  rol: user.rol as UserRole,
  activo: user.activo,
  createdAt: user.createdAt.toISOString()
});

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly database: PrismaClient) {}

  public async listUsers(): Promise<ManagedUser[]> {
    const users = await this.database.user.findMany({ orderBy: { createdAt: 'desc' } });
    return users.map(toManagedUser);
  }

  public async createUser(input: { email: string; nombre: string; rol: UserRole; passwordHash: string }): Promise<ManagedUser> {
    try {
      return toManagedUser(await this.database.user.create({ data: input }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  public async findUserById(id: string): Promise<ManagedUser | null> {
    const user = await this.database.user.findUnique({ where: { id } });
    return user ? toManagedUser(user) : null;
  }

  public async updateUser(id: string, input: UpdateManagedUserDTO & { passwordHash?: string }): Promise<ManagedUser> {
    try {
      return toManagedUser(await this.database.user.update({
        where: { id },
        data: {
          ...(input.rol !== undefined ? { rol: input.rol } : {}),
          ...(input.activo !== undefined ? { activo: input.activo } : {}),
          ...(input.passwordHash !== undefined ? { passwordHash: input.passwordHash } : {})
        }
      }));
    } catch (error) {
      this.rethrowKnownPersistenceError(error);
    }
  }

  public async deactivateUser(id: string): Promise<ManagedUser> {
    return this.updateUser(id, { activo: false });
  }

  private rethrowKnownPersistenceError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new DomainError('CONFLICT', 'Ya existe un usuario con el correo enviado.');
      if (error.code === 'P2025') throw new DomainError('NOT_FOUND', 'No existe el usuario solicitado.');
    }
    throw error;
  }
}
