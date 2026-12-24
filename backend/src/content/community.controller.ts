import { BadRequestException, Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const IMAGE_PATH = /^\/uploads\/[A-Za-z0-9._-]{1,200}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Public: Articles & Insights and the Photo Gallery, and the forms to suggest new ones (hidden until an admin approves). */
@Controller('content')
export class CommunityController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('articles')
  async articles() {
    const rows = await this.prisma.article.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
    return {
      items: rows.map((r) => ({
        id: r.id, title: r.title, summary: r.summary, imageUrl: r.imageUrl,
        author: r.author, category: r.category, createdAt: r.createdAt,
      })),
    };
  }

  @Get('articles/:id')
  async article(@Param('id', ParseIntPipe) id: number) {
    const r = await this.prisma.article.findFirst({ where: { id, isActive: true } });
    if (!r) throw new NotFoundException('Article not found.');
    return {
      item: {
        id: r.id, title: r.title, summary: r.summary, body: r.body, imageUrl: r.imageUrl,
        author: r.author, category: r.category, createdAt: r.createdAt,
      },
    };
  }

  @Get('photos')
  async photos() {
    const rows = await this.prisma.photo.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
    return { items: rows.map((r) => ({ id: r.id, title: r.title, imageUrl: r.imageUrl, caption: r.caption, category: r.category })) };
  }

  /** Limited to 5 per minute per visitor. */
  @Post('article-submissions')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async submitArticle(@Body() body: Record<string, unknown>) {
    const title = str(body.title);
    const summary = str(body.summary);
    const text = str(body.body);
    const category = str(body.category);
    const imageUrl = str(body.imageUrl);
    const name = str(body.name);
    const email = str(body.email);
    if (title.length < 2 || title.length > 200) throw new BadRequestException('Enter the article title (2 to 200 characters).');
    if (summary.length > 400) throw new BadRequestException('The short summary can be up to 400 characters.');
    if (text.length < 30 || text.length > 20000) throw new BadRequestException('The article text must be between 30 and 20,000 characters.');
    if (category.length > 60) throw new BadRequestException('Category can be up to 60 characters.');
    if (imageUrl && !IMAGE_PATH.test(imageUrl)) throw new BadRequestException('Please upload the cover picture again.');
    if (name.length < 2 || name.length > 120) throw new BadRequestException('Enter your name.');
    if (email.length > 160 || !EMAIL.test(email)) throw new BadRequestException('Enter a valid email address.');
    await this.prisma.article.create({
      data: {
        title, summary: summary || null, body: text, category: category || null, imageUrl: imageUrl || null,
        author: name, isActive: false, status: 'PENDING', submittedBy: name, submittedEmail: email,
      },
    });
    return { ok: true };
  }

  /** Limited to 5 per minute per visitor. */
  @Post('photo-submissions')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async submitPhoto(@Body() body: Record<string, unknown>) {
    const title = str(body.title);
    const caption = str(body.caption);
    const category = str(body.category);
    const imageUrl = str(body.imageUrl);
    const name = str(body.name);
    const email = str(body.email);
    if (title.length < 2 || title.length > 200) throw new BadRequestException('Enter a title for the photo (2 to 200 characters).');
    if (!IMAGE_PATH.test(imageUrl)) throw new BadRequestException('Please upload a photo.');
    if (caption.length > 300) throw new BadRequestException('The caption can be up to 300 characters.');
    if (category.length > 60) throw new BadRequestException('Category can be up to 60 characters.');
    if (name.length < 2 || name.length > 120) throw new BadRequestException('Enter your name.');
    if (email.length > 160 || !EMAIL.test(email)) throw new BadRequestException('Enter a valid email address.');
    await this.prisma.photo.create({
      data: {
        title, imageUrl, caption: caption || null, category: category || null,
        isActive: false, status: 'PENDING', submittedBy: name, submittedEmail: email,
      },
    });
    return { ok: true };
  }
}
