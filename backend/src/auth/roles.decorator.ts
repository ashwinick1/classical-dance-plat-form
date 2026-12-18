import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
/** Example: @Roles('ORGANIZER', 'ADMIN') together with @UseGuards(JwtAuthGuard, RolesGuard) */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
