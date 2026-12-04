import { prisma } from './db/prisma';
import { PrismaAuthUserRepository } from './repositories/prisma-auth-user.repository';
import { AuthService } from './services/auth.service';

const userRepository = new PrismaAuthUserRepository(prisma);
export const authService = new AuthService(userRepository);
