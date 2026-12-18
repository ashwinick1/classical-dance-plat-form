import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Use AFTER JwtAuthGuard. It checks the database (not just the token), so if someone
 * stops being an admin they lose access straight away instead of when the token expires.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const id = Number(req.user?.sub);
    const user = Number.isInteger(id) ? await this.prisma.user.findUnique({ where: { id } }) : null;
    if (!user || user.role !== UserRole.ADMIN || !user.isApproved) {
      throw new ForbiddenException('Admins only');
    }
    return true;
  }
}
