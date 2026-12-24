import { BadRequestException, Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';

const TYPES: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  webm: 'video/webm',
  mov: 'video/quicktime',
  mp3: 'audio/mpeg',
};

/** Hands the browser a short-lived token so it can upload straight to Vercel Blob (the server only allows ~4.5 MB). */
async function makeToken(body: Record<string, unknown>, maxBytes: number) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new BadRequestException(
      'File upload is not set up yet. Please paste a YouTube or Vimeo link instead.',
    );
  }
  const name = typeof body.name === 'string' ? body.name : '';
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (!TYPES[ext]) throw new BadRequestException('Choose an MP4, WebM, MOV or MP3 file.');
  const safe = name.replace(/[^A-Za-z0-9._-]/g, '_').slice(-80);
  const pathname = `videos/${Date.now()}-${safe}`;
  const clientToken = await generateClientTokenFromReadWriteToken({
    token,
    pathname,
    allowedContentTypes: [TYPES[ext]],
    maximumSizeInBytes: maxBytes,
    validUntil: Date.now() + 60 * 60 * 1000,
  });
  return { clientToken, pathname };
}

/** Admin: up to 200 MB. */
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class VideoUploadController {
  @Post('video-upload-token')
  token(@Body() body: Record<string, unknown>) {
    return makeToken(body, 200 * 1024 * 1024);
  }
}

/** Logged-in visitors: up to 100 MB, limited to 5 per minute. */
@Controller('content')
@UseGuards(JwtAuthGuard)
export class UserVideoUploadController {
  @Post('video-upload-token')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  token(@Body() body: Record<string, unknown>) {
    return makeToken(body, 100 * 1024 * 1024);
  }
}
