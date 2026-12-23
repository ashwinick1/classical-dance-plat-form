import { BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import { join } from 'path';

// Vercel has no permanent disk, so uploaded pictures are kept in the database.
// Vercel also limits a request to about 4.5 MB, so we stop at 3 MB.
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB

let db: PrismaClient | null = null;
const prisma = () => (db ??= new PrismaClient());

const MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };

/** Reads the first bytes of the file, so a renamed .exe or .svg cannot pass as an image. */
export function detectImage(buf: Buffer): 'png' | 'jpg' | 'gif' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.toString('ascii', 0, 4) === 'GIF8') return 'gif';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Checks an uploaded file and saves it in the database. Returns the public path, e.g. /uploads/123-abc.png */
export async function saveImage(file: { buffer?: Buffer } | undefined): Promise<string> {
  if (!file?.buffer) throw new BadRequestException('Choose an image to upload');
  const ext = detectImage(file.buffer);
  if (!ext) throw new BadRequestException('Only PNG, JPG, GIF or WEBP images are allowed');
  if (file.buffer.length > MAX_IMAGE_BYTES) throw new BadRequestException('The picture is larger than 3 MB');
  const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
  await prisma().uploadedImage.create({ data: { name, mime: MIME[ext], data: new Uint8Array(file.buffer) } });
  return `/uploads/${name}`;
}

/** Finds a saved picture: in the database first, then (older files, local only) in the uploads folder. */
export async function readImage(name: string): Promise<{ mime: string; data: Buffer } | null> {
  if (!/^[A-Za-z0-9._-]{1,120}$/.test(name) || name.includes('..')) return null;
  const row = await prisma().uploadedImage.findUnique({ where: { name } });
  if (row) return { mime: row.mime, data: Buffer.from(row.data) };
  try {
    const data = await fs.readFile(join(process.cwd(), 'uploads', name));
    const ext = detectImage(data);
    return ext ? { mime: MIME[ext], data } : null;
  } catch {
    return null;
  }
}
