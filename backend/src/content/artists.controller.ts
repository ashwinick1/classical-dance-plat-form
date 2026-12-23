import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { ArtistsService } from './artists.service';

/** Public: the Artists page and the "Join as an Artist" form. */
@Controller('content')
export class ArtistsController {
  constructor(private readonly artists: ArtistsService) {}

  @Get('artists')
  list() {
    return this.artists.list();
  }

  /** Limited to 5 per minute per visitor. */
  @Post('artist-requests')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  submit(@Body() body: Record<string, unknown>) {
    return this.artists.submit(body);
  }
}

/** Admin only. */
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminArtistsController {
  constructor(private readonly artists: ArtistsService) {}

  @Post('artist-requests/:id/approve')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.artists.approve(id);
  }
}
