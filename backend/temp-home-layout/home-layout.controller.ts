import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** Public: the order and content of the home page sections (only the ones switched on). */
@Controller('content')
export class HomeLayoutController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('home-layout')
  async layout() {
    const rows = await this.prisma.homeSection.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    return { items: rows };
  }
}
