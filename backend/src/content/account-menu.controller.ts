import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { AdminGuard } from './admin.guard';

const ICONS = ['dashboard', 'profile', 'ticket', 'clipboard', 'orders', 'heart', 'store', 'calendar', 'cart', 'bell', 'book', 'star', 'help', 'settings', 'link'];
const SHOW_FOR = ['all', 'vendor', 'admin'];
const DEFAULTS = [
  { label: 'My Dashboard', url: '/account', icon: 'dashboard', showFor: 'all' },
  { label: 'My Profile', url: '/account/profile', icon: 'profile', showFor: 'all' },
  { label: 'My Event Bookings', url: '/account/bookings', icon: 'ticket', showFor: 'all' },
  { label: 'My Event Registrations', url: '/account/registrations', icon: 'clipboard', showFor: 'all' },
  { label: 'My Orders / Products', url: '/account/orders', icon: 'orders', showFor: 'all' },
  { label: 'My Wishlist', url: '/wishlist', icon: 'heart', showFor: 'all' },
  { label: 'Vendor dashboard', url: '/dashboard', icon: 'store', showFor: 'vendor' },
];

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const safeUrl = (u: string) => (u.startsWith('/') && !u.startsWith('//')) || /^https?:\/\/\S+$/i.test(u);

/** Public: the My Account menu (only the items that are switched on). */
@Controller('content')
export class AccountMenuPublicController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('account-menu')
  async menu() {
    const rows = await this.prisma.accountMenuItem.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    return { items: rows.map((r) => ({ id: r.id, label: r.label, url: r.url, icon: r.icon, showFor: r.showFor, newTab: r.newTab })) };
  }
}

/** Admin: add, change, reorder, hide and remove the My Account menu items. */
@Controller('admin/account-menu')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AccountMenuAdminController {
  constructor(private readonly prisma: PrismaService) {}

  private clean(body: Record<string, unknown>, partial: boolean) {
    const out: Record<string, unknown> = {};
    if (!partial || body.label !== undefined) {
      const label = str(body.label);
      if (label.length < 1 || label.length > 60) throw new BadRequestException('Enter a name for the menu item (up to 60 letters).');
      out.label = label;
    }
    if (!partial || body.url !== undefined) {
      const url = str(body.url);
      if (!url || url.length > 300 || !safeUrl(url)) throw new BadRequestException('Enter a page address that starts with / (like /events) or https://');
      out.url = url;
    }
    if (body.icon !== undefined) {
      if (!ICONS.includes(str(body.icon))) throw new BadRequestException('Choose an icon from the list.');
      out.icon = str(body.icon);
    }
    if (body.showFor !== undefined) {
      if (!SHOW_FOR.includes(str(body.showFor))) throw new BadRequestException('Choose who can see this item.');
      out.showFor = str(body.showFor);
    }
    if (body.newTab !== undefined) out.newTab = body.newTab === true;
    if (body.isActive !== undefined) out.isActive = body.isActive === true;
    if (body.sortOrder !== undefined) {
      const n = Number(body.sortOrder);
      if (!Number.isInteger(n) || n < 0 || n > 100000) throw new BadRequestException('The order must be a whole number.');
      out.sortOrder = n;
    }
    return out;
  }

  @Get()
  async list() {
    return { items: await this.prisma.accountMenuItem.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }) };
  }

  @Post()
  async create(@Body() body: Record<string, unknown>) {
    const data = this.clean(body, false) as { label: string; url: string };
    const last = await this.prisma.accountMenuItem.findFirst({ orderBy: { sortOrder: 'desc' } });
    const item = await this.prisma.accountMenuItem.create({ data: { sortOrder: (last?.sortOrder ?? 0) + 1, ...data } });
    return { item };
  }

  /** Puts the built-in menu in the table so it can be edited (only when the table is empty). */
  @Post('load-defaults')
  async loadDefaults() {
    if ((await this.prisma.accountMenuItem.count()) > 0) throw new BadRequestException('The menu already has items.');
    await this.prisma.accountMenuItem.createMany({ data: DEFAULTS.map((d, i) => ({ ...d, sortOrder: i + 1 })) });
    return { ok: true };
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) {
    if (!(await this.prisma.accountMenuItem.findUnique({ where: { id } }))) throw new NotFoundException('Menu item not found');
    const item = await this.prisma.accountMenuItem.update({ where: { id }, data: this.clean(body, true) });
    return { item };
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.prisma.accountMenuItem.deleteMany({ where: { id } });
    return { ok: true };
  }
}
