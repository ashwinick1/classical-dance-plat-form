import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** Public: the website's header menu (only the items the admin has switched on). */
@Controller('content')
export class MenuController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('menu')
  async menu() {
    const rows = await this.prisma.menuItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    return {
      items: rows.map((r) => ({
        id: r.id,
        label: r.label,
        url: r.url,
        parentId: r.parentId,
        showFor: r.showFor,
        newTab: r.newTab,
      })),
    };
  }
}
