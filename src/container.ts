import { prisma } from './db/prisma';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { LoanService } from './services/loan.service';
import { PrismaUserRepository } from './repositories/user.repository';
import { PrismaEnvironmentRepository } from './repositories/environment.repository';
import { PrismaAssetRepository } from './repositories/asset.repository';
import { PrismaIncidentRepository } from './repositories/incident.repository';
import { PrismaDashboardRepository } from './repositories/dashboard.repository';
import { UserService } from './services/user.service';
import { EnvironmentService } from './services/environment.service';
import { AssetService } from './services/asset.service';
import { IncidentService } from './services/incident.service';
import { DashboardService } from './services/dashboard.service';

const loanRepository = new PrismaLoanRepository(prisma);
export const loanService = new LoanService(loanRepository);

export const userService = new UserService(new PrismaUserRepository(prisma));
export const environmentService = new EnvironmentService(new PrismaEnvironmentRepository(prisma));
export const assetService = new AssetService(new PrismaAssetRepository(prisma));
export const incidentService = new IncidentService(new PrismaIncidentRepository(prisma));
export const dashboardService = new DashboardService(new PrismaDashboardRepository(prisma));
