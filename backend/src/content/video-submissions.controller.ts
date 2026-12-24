import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const VIDEO_LINK =
  /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)[A-Za-z0-9_-]{11}|youtu\.be\/[A-Za-z0-9_-]{11}|(?:www\.)?vimeo\.com\/(?:video\/)?\d+|[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/videos\/\S+\.(?:mp4|m4v|webm|mov|mp3))/i;

/** Public: anyone can suggest a video. It stays hidden until an admin switches it on. */
@Controller('content')
export class VideoSubmissionsController {
  constructor(private readonly prisma: PrismaService) {}

  /** Limited to 5 per minute per visitor. */
  @Post('video-submissions')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async submit(@Body() body: Record<string, unknown>) {
    const title = str(body.title);
    const videoUrl = str(body.videoUrl);
    const description = str(body.description);
    const category = str(body.category);
    const name = str(body.name);
    const email = str(body.email);

    if (title.length < 2 || title.length > 200) throw new BadRequestException('Enter the video title (2 to 200 characters).');
    if (!VIDEO_LINK.test(videoUrl) || videoUrl.length > 500)
      throw new BadRequestException('Upload a video file or paste a YouTube or Vimeo link.');
    if (description.length > 600) throw new BadRequestException('Short text can be up to 600 characters.');
    if (category.length > 60) throw new BadRequestException('Category can be up to 60 characters.');
    if (name.length < 2 || name.length > 120) throw new BadRequestException('Enter your name.');
    if (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestException('Enter a valid email address.');

    await this.prisma.video.create({
      data: {
        title,
        videoUrl,
        description: description || null,
        category: category || null,
        isActive: false,
        status: 'PENDING',
        submittedBy: name,
        submittedEmail: email,
        sortOrder: 0,
      },
    });
    return { ok: true };
  }
}
