import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminController } from './admin.controller';
import { AdminGuard } from './admin.guard';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';
import { EventsService } from './events.service';
import { PaymentsService } from './payments.service';

import { VendorController } from './vendor.controller';
import { VendorService } from './vendor.service';

import { UploadsController } from './uploads.controller';

import { AdminArtistsController, ArtistsController } from './artists.controller';
import { ArtistsService } from './artists.service';

import { MenuController } from './menu.controller';

import { VideosController } from './videos.controller';

import { UserVideoUploadController, VideoUploadController } from './video-upload.controller';

import { VideoSubmissionsController } from './video-submissions.controller';

import { CommunityController } from './community.controller';

import { HomeLayoutController } from './home-layout.controller';

import { ShopController, AdminShopController, VendorOrdersController } from './shop.controller';

import { AccountController } from './account.controller';

import { AccountMenuPublicController, AccountMenuAdminController } from './account-menu.controller';

@Module({
  imports: [PrismaModule, AuthModule], // AuthModule gives us JwtAuthGuard / JwtService
  controllers: [AccountMenuPublicController, AccountMenuAdminController, AccountController, ShopController, AdminShopController, VendorOrdersController, HomeLayoutController, CommunityController, UserVideoUploadController, VideoSubmissionsController, VideoUploadController, VideosController, MenuController, ArtistsController, AdminArtistsController, UploadsController, VendorController, ContentController, AdminController],
  providers: [ArtistsService, VendorService, ContentService, EventsService, PaymentsService, AdminGuard],
})
export class ContentModule {}
