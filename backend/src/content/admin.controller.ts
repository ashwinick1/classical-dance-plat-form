import {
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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { ContentService } from './content.service';
import { EventsService } from './events.service';
import { MAX_IMAGE_BYTES, saveImage } from './upload.util';
import { VendorService } from './vendor.service';

/** Everything here needs a logged-in ADMIN. */
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(
    private readonly content: ContentService,
    private readonly events: EventsService,
    private readonly vendors: VendorService,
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
    return { url: await saveImage(file) };
  }

  /** Creates a hidden draft event from an organizer's request. */
  @Post('event-submissions/:id/approve')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.events.approve(id);
  }

  /** Vendor accounts: list them, approve or switch off (shows or hides their shop and products). */
  @Get('vendor-accounts')
  vendorAccounts() {
    return this.vendors.listAccounts();
  }

  @Put('vendor-accounts/:id')
  setVendorApproved(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) {
    return this.vendors.setApproved(id, body?.approved === true);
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
