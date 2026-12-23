import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { readImage } from './upload.util';

/** Public: serves uploaded pictures at /api/uploads/<file> (the website reaches them as /uploads/<file>). */
@Controller('uploads')
export class UploadsController {
  @Get(':name')
  async file(@Param('name') name: string, @Res() res: any) {
    const img = await readImage(name);
    if (!img) throw new NotFoundException();
    res.setHeader('Content-Type', img.mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(img.data);
  }
}
