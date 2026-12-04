import { PrismaClient } from '@prisma/client';
import { DashboardSummaryDTO } from '../dtos/dashboard.dto';

export type DashboardSummary = DashboardSummaryDTO;

export interface DashboardRepository {
  getDashboardSummary(): Promise<DashboardSummary>;
}

export class PrismaDashboardRepository implements DashboardRepository {
  constructor(private readonly database: PrismaClient) {}

  public async getDashboardSummary(): Promise<DashboardSummary> {
    const [totalUsuarios, ambientesActivos, equiposOperativos, novedadesCriticasSinResolver] =
      await this.database.$transaction([
        this.database.user.count(),
        this.database.room.count({ where: { estado: 'OPERATIVO' } }),
        this.database.equipment.count({ where: { estado: 'OPERATIVO' } }),
        this.database.incident.count({ where: { prioridad: 'ALTA', estado: { not: 'RESUELTA' } } })
      ]);

    return { totalUsuarios, ambientesActivos, equiposOperativos, novedadesCriticasSinResolver };
  }
}
