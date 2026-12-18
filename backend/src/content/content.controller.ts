import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ContentService } from './content.service';
import { EventsService } from './events.service';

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

  /** "Organize an Event" form (limited to 5 per minute per visitor). */
  @Post('event-submissions')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  submit(@Body() body: Record<string, unknown>) {
    return this.events.submit(body);
  }
}
