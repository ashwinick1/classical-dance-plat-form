import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  ServiceUnavailableException,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { randomBytes } from 'crypto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { AdminGuard } from './admin.guard';
import { PaymentsService } from './payments.service';

type AuthReq = { user: { sub: number } };
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const STATUSES = ['PENDING_PAYMENT', 'PAID', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const PAID_STATUSES = ['PAID', 'PACKED', 'SHIPPED', 'DELIVERED'];

/** Visitors: pay for the items in the cart (logged-in users only). */
@UseGuards(JwtAuthGuard)
@Controller('content/shop')
export class ShopController {
  constructor(private readonly prisma: PrismaService, private readonly payments: PaymentsService) {}

  /** Checks the cart against the real prices, saves the order and opens a Razorpay payment. */
  @Post('checkout')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async checkout(@Req() req: AuthReq, @Body() body: Record<string, unknown>) {
    const name = str(body.name);
    const phone = str(body.phone);
    const address = str(body.address);
    const city = str(body.city);
    const state = str(body.state);
    const pincode = str(body.pincode);
    if (name.length < 2 || name.length > 120) throw new BadRequestException('Enter your full name.');
    if (!/^[+0-9][0-9 ()-]{7,17}$/.test(phone)) throw new BadRequestException('Enter a valid phone number.');
    if (address.length < 5 || address.length > 400) throw new BadRequestException('Enter your full delivery address.');
    if (city.length < 2 || city.length > 100) throw new BadRequestException('Enter your city.');
    if (state.length < 2 || state.length > 100) throw new BadRequestException('Enter your state.');
    if (!/^[0-9]{6}$/.test(pincode)) throw new BadRequestException('Enter a 6-digit pincode.');

    const raw = Array.isArray(body.items) ? body.items : [];
    if (raw.length < 1 || raw.length > 20) throw new BadRequestException('Your cart is empty.');
    const qtyById = new Map<number, number>();
    for (const r of raw) {
      const id = Number((r as { productId?: unknown })?.productId);
      const qty = Number((r as { qty?: unknown })?.qty);
      if (!Number.isInteger(id) || id < 1 || !Number.isInteger(qty) || qty < 1 || qty > 10)
        throw new BadRequestException('Your cart has an item that is not valid.');
      qtyById.set(id, Math.min(10, (qtyById.get(id) || 0) + qty));
    }

    // prices always come from the database, never from the browser
    const products = await this.prisma.marketProduct.findMany({ where: { id: { in: [...qtyById.keys()] }, isActive: true } });
    if (products.length !== qtyById.size)
      throw new BadRequestException('Some items in your cart are no longer available. Please check your cart.');
    let total = 0;
    const lines = products.map((p) => {
      if (!p.price || p.price < 1) throw new BadRequestException(`"${p.name}" cannot be bought online.`);
      const qty = qtyById.get(p.id) as number;
      total += p.price * qty;
      return {
        productId: p.id,
        ownerId: (p as { ownerId?: number | null }).ownerId ?? null,
        name: p.name,
        price: p.price,
        qty,
        imageUrl: p.imageUrl,
      };
    });
    if (total > 500000) throw new BadRequestException('The order total is too high for one online payment. Please order in smaller parts.');
    if (!this.payments.enabled())
      throw new ServiceUnavailableException('Online payment is not switched on yet. Please try again later.');

    const d = new Date();
    const orderNo = `ND-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const order = await this.prisma.shopOrder.create({
      data: { orderNo, userId: req.user.sub, name, phone, address, city, state, pincode, total, items: { create: lines } },
    });
    try {
      const rp = await this.payments.createOrder(total * 100, orderNo, { orderNo });
      await this.prisma.shopOrder.update({ where: { id: order.id }, data: { razorpayOrderId: rp.id } });
      return { orderNo, razorpayOrderId: rp.id, amount: rp.amount, currency: rp.currency, keyId: this.payments.publicKey() };
    } catch (e) {
      await this.prisma.shopOrder.delete({ where: { id: order.id } }).catch(() => undefined);
      throw e;
    }
  }

  /** Called after Razorpay says "paid": checks the signature, then marks the order paid. */
  @Post('verify')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async verify(@Req() req: AuthReq, @Body() body: Record<string, unknown>) {
    const razorpayOrderId = str(body.razorpayOrderId);
    const paymentId = str(body.paymentId);
    const signature = str(body.signature);
    if (!razorpayOrderId || !paymentId || !signature) throw new BadRequestException('Payment details are missing.');
    const order = await this.prisma.shopOrder.findFirst({ where: { razorpayOrderId, userId: req.user.sub } });
    if (!order) throw new NotFoundException('Order not found.');
    if (!this.payments.verifySignature(razorpayOrderId, paymentId, signature))
      throw new BadRequestException(`We could not confirm this payment. If money was deducted, contact us with order number ${order.orderNo}.`);
    if (order.status === 'PENDING_PAYMENT')
      await this.prisma.shopOrder.update({ where: { id: order.id }, data: { status: 'PAID', razorpayPaymentId: paymentId } });
    return { ok: true, orderNo: order.orderNo };
  }

  /** The logged-in customer's own orders. */
  @Get('orders')
  async myOrders(@Req() req: AuthReq) {
    const orders = await this.prisma.shopOrder.findMany({
      where: { userId: req.user.sub, status: { not: 'PENDING_PAYMENT' } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { items: true },
    });
    return { orders };
  }
}

/** Admin: see and update every order. */
@Controller('admin/shop')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminShopController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('orders')
  async list(@Query('status') status?: string) {
    const where = status && STATUSES.includes(status) ? { status } : { status: { not: 'PENDING_PAYMENT' } };
    const orders = await this.prisma.shopOrder.findMany({ where, orderBy: { createdAt: 'desc' }, take: 300, include: { items: true } });
    return { orders };
  }

  @Put('orders/:id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) {
    const status = str(body.status);
    if (!STATUSES.includes(status)) throw new BadRequestException('Choose a valid status.');
    const order = await this.prisma.shopOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found.');
    const updated = await this.prisma.shopOrder.update({ where: { id }, data: { status }, include: { items: true } });
    return { order: updated };
  }
}

/** Vendors: the paid orders that contain their own products. */
@Controller('vendor')
@UseGuards(JwtAuthGuard)
export class VendorOrdersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('orders')
  async mine(@Req() req: AuthReq) {
    const rows = await this.prisma.shopOrderItem.findMany({
      where: { ownerId: req.user.sub, order: { status: { in: PAID_STATUSES } } },
      orderBy: { id: 'desc' },
      take: 300,
      include: { order: true },
    });
    const byOrder = new Map<number, { orderNo: string; createdAt: Date; status: string; customer: Record<string, string>; items: { name: string; qty: number; price: number }[]; subtotal: number }>();
    for (const r of rows) {
      let o = byOrder.get(r.orderId);
      if (!o) {
        o = {
          orderNo: r.order.orderNo,
          createdAt: r.order.createdAt,
          status: r.order.status,
          customer: { name: r.order.name, phone: r.order.phone, address: r.order.address, city: r.order.city, state: r.order.state, pincode: r.order.pincode },
          items: [],
          subtotal: 0,
        };
        byOrder.set(r.orderId, o);
      }
      o.items.push({ name: r.name, qty: r.qty, price: r.price });
      o.subtotal += r.price * r.qty;
    }
    return { orders: [...byOrder.values()] };
  }
}
