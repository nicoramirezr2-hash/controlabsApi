import { CreateEquipmentDTO, UpdateEquipmentDTO } from '../dtos/management.dto';
import { AssetRepository, Equipment } from '../repositories/asset.repository';

export class AssetService {
  constructor(private readonly repository: AssetRepository) {}

  public listEquipment(roomId?: string): Promise<Equipment[]> {
    return this.repository.listEquipment(roomId);
  }

  public createEquipment(input: CreateEquipmentDTO): Promise<Equipment> {
    return this.repository.createEquipment(input);
  }

  public updateEquipment(id: string, input: UpdateEquipmentDTO): Promise<Equipment> {
    return this.repository.updateEquipment(id, input);
  }
}
