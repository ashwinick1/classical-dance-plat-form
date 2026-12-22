import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { VendorService } from './vendor.service';

/** The vendor's own area: /api/vendor/... (logged-in vendors only) */
@UseGuards(JwtAuthGuard)
@Controller('vendor')
export class VendorController {
  constructor(private readonly vendors: VendorService) {}

  @Get('me')
  me(@Req() req: { user: { sub: number } }) {
    return this.vendors.me(req.user.sub);
  }

  @Put('shop')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  saveShop(@Req() req: { user: { sub: number } }, @Body() body: Record<string, unknown>) {
    return this.vendors.saveShop(req.user.sub, body);
  }

  @Post('products')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  createProduct(@Req() req: { user: { sub: number } }, @Body() body: Record<string, unknown>) {
    return this.vendors.createProduct(req.user.sub, body);
  }

  @Put('products/:id')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  updateProduct(@Req() req: { user: { sub: number } }, @Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) {
    return this.vendors.updateProduct(req.user.sub, id, body);
  }

  @Delete('products/:id')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  removeProduct(@Req() req: { user: { sub: number } }, @Param('id', ParseIntPipe) id: number) {
    return this.vendors.removeProduct(req.user.sub, id);
  }
}
