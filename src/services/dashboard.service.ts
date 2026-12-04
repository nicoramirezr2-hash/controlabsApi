import { DashboardRepository, DashboardSummary } from '../repositories/dashboard.repository';

export class DashboardService {
  constructor(private readonly repository: DashboardRepository) {}

  public getSummary(): Promise<DashboardSummary> {
    return this.repository.getDashboardSummary();
  }
}
