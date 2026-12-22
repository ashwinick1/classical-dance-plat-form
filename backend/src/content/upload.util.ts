import { BadRequestException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import { join } from 'path';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/** Reads the first bytes of the file, so a renamed .exe or .svg cannot pass as an image. */
export function detectImage(buf: Buffer): 'png' | 'jpg' | 'gif' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.toString('ascii', 0, 4) === 'GIF8') return 'gif';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Checks an uploaded file and saves it under uploads/. Returns the public path, e.g. /uploads/123-abc.png */
export async function saveImage(file: { buffer?: Buffer } | undefined): Promise<string> {
  if (!file?.buffer) throw new BadRequestException('Choose an image to upload');
  const ext = detectImage(file.buffer);
  if (!ext) throw new BadRequestException('Only PNG, JPG, GIF or WEBP images are allowed');
  const dir = join(process.cwd(), 'uploads');
  await fs.mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
  await fs.writeFile(join(dir, name), file.buffer);
  return `/uploads/${name}`;
}
