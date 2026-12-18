import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import { join } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { ContentService } from './content.service';
import { EventsService } from './events.service';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/** Reads the first bytes of the file, so a renamed .exe or .svg cannot pass as an image. */
function detectImage(buf: Buffer): 'png' | 'jpg' | 'gif' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.toString('ascii', 0, 4) === 'GIF8') return 'gif';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Everything here needs a logged-in ADMIN. */
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(
    private readonly content: ContentService,
    private readonly events: EventsService,
  ) {}

  @Get('settings')
  getSettings() {
    return this.content.getSettings();
  }

  @Put('settings')
  saveSettings(@Body() body: Record<string, unknown>) {
    return this.content.saveSettings(body);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } }))
  async upload(@UploadedFile() file: any) {
    if (!file?.buffer) throw new BadRequestException('Choose an image to upload');
    const ext = detectImage(file.buffer);
    if (!ext) throw new BadRequestException('Only PNG, JPG, GIF or WEBP images are allowed');

    const dir = join(process.cwd(), 'uploads');
    await fs.mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
    await fs.writeFile(join(dir, name), file.buffer);
    return { url: `/uploads/${name}` };
  }

  /** Creates a hidden draft event from an organizer's request. */
  @Post('event-submissions/:id/approve')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.events.approve(id);
  }

  @Get('content/:resource')
  list(@Param('resource') resource: string, @Query('section') section?: string) {
    return this.content.list(resource, section);
  }

  @Post('content/:resource')
  create(@Param('resource') resource: string, @Body() body: Record<string, unknown>) {
    return this.content.create(resource, body);
  }

  @Put('content/:resource/:id')
  update(
    @Param('resource') resource: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.content.update(resource, id, body);
  }

  @Delete('content/:resource/:id')
  remove(@Param('resource') resource: string, @Param('id', ParseIntPipe) id: number) {
    return this.content.remove(resource, id);
  }
}
