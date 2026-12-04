import bcrypt from 'bcryptjs';
import { CreateManagedUserDTO, UpdateManagedUserDTO } from '../dtos/management.dto';
import { DomainError } from '../errors/domain.error';
import { ManagedUser, UserRepository } from '../repositories/user.repository';

export class UserService {
  constructor(private readonly repository: UserRepository) {}

  public listUsers(): Promise<ManagedUser[]> {
    return this.repository.listUsers();
  }

  public async createUser(input: CreateManagedUserDTO): Promise<ManagedUser> {
    return this.repository.createUser({
      email: input.email.trim().toLowerCase(),
      nombre: input.nombre.trim(),
      rol: input.rol,
      passwordHash: await bcrypt.hash(input.password, 12)
    });
  }

  public async getUserById(id: string): Promise<ManagedUser> {
    const user = await this.repository.findUserById(id);
    if (!user) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return user;
  }

  public async updateUser(id: string, input: UpdateManagedUserDTO): Promise<ManagedUser> {
    const { password, ...changes } = input;
    return this.repository.updateUser(id, {
      ...changes,
      ...(password !== undefined ? { passwordHash: await bcrypt.hash(password, 12) } : {})
    });
  }

  public deactivateUser(id: string): Promise<ManagedUser> {
    return this.repository.deactivateUser(id);
  }
}
