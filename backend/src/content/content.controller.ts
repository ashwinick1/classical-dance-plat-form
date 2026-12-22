import { Body, Controller, Get, Param, ParseIntPipe, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ContentService } from './content.service';
import { EventsService } from './events.service';
import { MAX_IMAGE_BYTES, saveImage } from './upload.util';

/** Public: the website reads everything it shows from here. */
@Controller('content')
export class ContentController {
  constructor(
    private readonly content: ContentService,
    private readonly events: EventsService,
  ) {}

  @Get('home')
  home() {
    return this.content.home();
  }

  /** Marketplace page: categories, products and vendors that are switched on. */
  @Get('marketplace')
  marketplace() {
    return this.content.market();
  }

  /** Colours, logo and favicon: loaded on every page. */
  @Get('site')
  site() {
    return this.content.site();
  }

  /** Events page. */
  @Get('events')
  eventList() {
    return this.events.list();
  }

  /** Book tickets / register for an event (limited to 5 per minute per visitor). */
  @Post('events/:id/book')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  book(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) {
    return this.events.book(id, body);
  }

  /** Picture upload for logged-in visitors (organizers): 5 MB, PNG/JPG/GIF/WEBP, 10 per minute. */
  @Post('payments/verify')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  verifyPayment(@Body() body: Record<string, unknown>) {
    return this.events.verifyPayment(body);
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } }))
  async upload(@UploadedFile() file: any) {
    return { url: await saveImage(file) };
  }

  /** "Organize an Event" form (limited to 5 per minute per visitor). */
  @Post('event-submissions')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  submit(@Body() body: Record<string, unknown>) {
    return this.events.submit(body);
  }
}
