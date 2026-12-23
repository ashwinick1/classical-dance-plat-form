import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type Row = Record<string, unknown>;

const MAX_PRODUCTS = 100;
const ICONS = ['Shirt', 'Gem', 'Bell', 'Video', 'Palette', 'Music', 'Mic', 'Sparkles', 'ShoppingBag', 'Star', 'Heart', 'Award', 'Users', 'MapPin', 'Globe'];

/** Everything a vendor can do for their own shop and products. A vendor can never touch another vendor's rows. */
@Injectable()
export class VendorService {
  constructor(private readonly prisma: PrismaService) {}

  private async vendor(sub: unknown) {
    const user = await this.prisma.user.findUnique({ where: { id: Number(sub) } });
    if (!user || String(user.role) !== 'VENDOR') throw new ForbiddenException('This area is for vendor accounts');
    return user;
  }

  private text(body: Row, key: string, label: string, min: number, max: number, required = true): string | null {
    const raw = body?.[key];
    const v = typeof raw === 'string' ? raw.trim() : '';
    if (!v) {
      if (required) throw new BadRequestException(`${label} is required`);
      return null;
    }
    if (v.length < min || v.length > max) throw new BadRequestException(`${label} must be ${min} to ${max} characters`);
    return v;
  }

  private image(body: Row): string | null {
    const v = body?.imageUrl;
    if (v === undefined || v === null || v === '') return null;
    if (typeof v !== 'string' || !/^\/uploads\/[A-Za-z0-9._-]{1,120}$/.test(v)) throw new BadRequestException('Upload the picture again');
    return v;
  }

  private async productData(body: Row) {
    const name = this.text(body, 'name', 'Product name', 2, 200) as string;
    const tag = this.text(body, 'tag', 'Tag', 1, 60, false);
    const description = this.text(body, 'description', 'Description', 1, 500, false);

    let price: number | null = null;
    if (body?.price !== undefined && body.price !== null && body.price !== '') {
      price = Number(body.price);
      if (!Number.isInteger(price) || price < 0 || price > 10_000_000) throw new BadRequestException('Enter the price as a whole number of rupees');
    }

    let categoryId: number | null = null;
    if (body?.categoryId !== undefined && body.categoryId !== null && body.categoryId !== '') {
      categoryId = Number(body.categoryId);
      const cat = Number.isInteger(categoryId)
        ? await this.prisma.marketCategory.findFirst({ where: { id: categoryId, isActive: true } })
        : null;
      if (!cat) throw new BadRequestException('Choose a valid category');
    }
    return { name, tag, description, price, categoryId, imageUrl: this.image(body) };
  }

  async me(sub: unknown) {
    const user = await this.vendor(sub);
    const [shop, products, categories] = await Promise.all([
      this.prisma.marketVendor.findFirst({ where: { ownerId: user.id } }),
      this.prisma.marketProduct.findMany({ where: { ownerId: user.id }, orderBy: { id: 'desc' } }),
      this.prisma.marketCategory.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }),
    ]);
    return {
      user: { id: user.id, name: user.name, orgName: user.orgName, isApproved: user.isApproved },
      shop,
      products,
      categories,
    };
  }

  async saveShop(sub: unknown, body: Row) {
    const user = await this.vendor(sub);
    const name = this.text(body, 'name', 'Shop name', 2, 200) as string;
    const type = this.text(body, 'type', 'What you sell', 2, 200) as string;
    const icon = typeof body?.icon === 'string' && ICONS.includes(body.icon) ? body.icon : null;

    const existing = await this.prisma.marketVendor.findFirst({ where: { ownerId: user.id } });
    if (existing) {
      return this.prisma.marketVendor.update({ where: { id: existing.id }, data: { name, type, icon } });
    }
    // a new shop is shown at once for an approved vendor; otherwise it waits for approval
    return this.prisma.marketVendor.create({ data: { name, type, icon, ownerId: user.id, isActive: !!user.isApproved } });
  }

  async createProduct(sub: unknown, body: Row) {
    const user = await this.vendor(sub);
    const count = await this.prisma.marketProduct.count({ where: { ownerId: user.id } });
    if (count >= MAX_PRODUCTS) throw new BadRequestException(`You can list up to ${MAX_PRODUCTS} products`);
    const data = await this.productData(body);
    // approved vendors go live at once; others wait until the admin approves the account
    return this.prisma.marketProduct.create({ data: { ...data, ownerId: user.id, isActive: !!user.isApproved } });
  }

  async updateProduct(sub: unknown, id: number, body: Row) {
    const user = await this.vendor(sub);
    const own = await this.prisma.marketProduct.findFirst({ where: { id, ownerId: user.id } });
    if (!own) throw new NotFoundException('Product not found');
    const data = await this.productData(body);
    return this.prisma.marketProduct.update({ where: { id }, data });
  }

  async removeProduct(sub: unknown, id: number) {
    const user = await this.vendor(sub);
    const own = await this.prisma.marketProduct.findFirst({ where: { id, ownerId: user.id } });
    if (!own) throw new NotFoundException('Product not found');
    await this.prisma.marketProduct.delete({ where: { id } });
    return { ok: true };
  }

  /* ---------- used by the admin panel ---------- */

  async listAccounts() {
    const users = await this.prisma.user.findMany({ where: { role: 'VENDOR' as never }, orderBy: { id: 'desc' } });
    const ids = users.map((u) => u.id);
    const [shops, products] = await Promise.all([
      this.prisma.marketVendor.findMany({ where: { ownerId: { in: ids } } }),
      this.prisma.marketProduct.findMany({ where: { ownerId: { in: ids } }, select: { ownerId: true } }),
    ]);
    return {
      items: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        orgName: u.orgName,
        isApproved: u.isApproved,
        createdAt: u.createdAt,
        shopName: shops.find((x) => x.ownerId === u.id)?.name ?? null,
        products: products.filter((p) => p.ownerId === u.id).length,
      })),
    };
  }

  /** Approving shows the vendor's shop and all their products; switching it off hides them again. */
  async setApproved(id: number, approved: boolean) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || String(user.role) !== 'VENDOR') throw new NotFoundException('Vendor not found');
    await this.prisma.user.update({ where: { id }, data: { isApproved: approved } });
    await this.prisma.marketVendor.updateMany({ where: { ownerId: id }, data: { isActive: approved } });
    await this.prisma.marketProduct.updateMany({ where: { ownerId: id }, data: { isActive: approved } });
    return { ok: true, isApproved: approved };
  }
}
