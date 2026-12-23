import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** Public: the videos the admin has switched on. */
@Controller('content')
export class VideosController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('videos')
  async videos() {
    const rows = await this.prisma.video.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
    return {
      items: rows.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        videoUrl: r.videoUrl,
        thumbnailUrl: r.thumbnailUrl,
        category: r.category,
      })),
    };
  }
}
