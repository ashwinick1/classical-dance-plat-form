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

@Module({
  imports: [PrismaModule, AuthModule], // AuthModule gives us JwtAuthGuard / JwtService
  controllers: [VendorController, ContentController, AdminController],
  providers: [VendorService, ContentService, EventsService, PaymentsService, AdminGuard],
})
export class ContentModule {}
