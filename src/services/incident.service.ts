import { CreateIncidentDTO, UpdateIncidentDTO } from '../dtos/management.dto';
import { Incident, IncidentRepository } from '../repositories/incident.repository';

export class IncidentService {
  constructor(private readonly repository: IncidentRepository) {}

  public listIncidents(): Promise<Incident[]> {
    return this.repository.listIncidents();
  }

  public createIncident(input: CreateIncidentDTO): Promise<Incident> {
    return this.repository.createIncident(input);
  }

  public updateIncident(id: string, input: UpdateIncidentDTO): Promise<Incident> {
    return this.repository.updateIncident(id, input);
  }
}
