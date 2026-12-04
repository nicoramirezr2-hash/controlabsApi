import { CreateRoomDTO, UpdateRoomDTO } from '../dtos/management.dto';
import { EnvironmentRepository, Room } from '../repositories/environment.repository';

export class EnvironmentService {
  constructor(private readonly repository: EnvironmentRepository) {}

  public listRooms(): Promise<Room[]> {
    return this.repository.listRooms();
  }

  public createRoom(input: CreateRoomDTO): Promise<Room> {
    return this.repository.createRoom(input);
  }

  public updateRoom(id: string, input: UpdateRoomDTO): Promise<Room> {
    return this.repository.updateRoom(id, input);
  }
}
