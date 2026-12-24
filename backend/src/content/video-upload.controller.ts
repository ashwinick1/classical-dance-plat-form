import { BadRequestException, Body, Controller, Post, UseGuards } from '@nestjs/common';
import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';

const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200 MB
const TYPES: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

/**
 * Videos are too big to pass through the server (Vercel allows ~4.5 MB), so the browser uploads them
 * straight to Vercel Blob. This endpoint (admin only) just hands the browser a short-lived upload token.
 */
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class VideoUploadController {
  @Post('video-upload-token')
  async token(@Body() body: Record<string, unknown>) {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      throw new BadRequestException(
        'Video storage is not set up yet. Add BLOB_READ_WRITE_TOKEN to the backend settings, or paste a YouTube link instead.',
      );
    }
    const name = typeof body.name === 'string' ? body.name : '';
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (!TYPES[ext]) throw new BadRequestException('Choose an MP4, WebM or MOV video.');
    const safe = name.replace(/[^A-Za-z0-9._-]/g, '_').slice(-80);
    const pathname = `videos/${Date.now()}-${safe}`;
    const clientToken = await generateClientTokenFromReadWriteToken({
      token,
      pathname,
      allowedContentTypes: [TYPES[ext]],
      maximumSizeInBytes: MAX_VIDEO_BYTES,
      validUntil: Date.now() + 60 * 60 * 1000,
    });
    return { clientToken, pathname };
  }
}
