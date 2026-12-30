import { BadRequestException, Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

type AuthReq = { user: { sub: number } };

/** "My account": the logged-in person's own event bookings, tickets and password. */
@UseGuards(JwtAuthGuard)
@Controller('content/account')
export class AccountController {
  constructor(private readonly prisma: PrismaService) {}

  /** Bookings made with the email or phone number of this account. */
  @Get('bookings')
  async bookings(@Req() req: AuthReq) {
    const me = await this.prisma.user.findUnique({ where: { id: req.user.sub } });
    if (!me) return { bookings: [] };
    const or: Record<string, string>[] = [];
    if (me.email) or.push({ email: me.email });
    if (me.phone) or.push({ phone: me.phone });
    if (!or.length) return { bookings: [] };
    const rows = await this.prisma.eventBooking.findMany({
      where: { OR: or, paymentStatus: { not: 'FAILED' } },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { event: { select: { id: true, title: true, dateLabel: true, location: true, imageUrl: true, category: true } } },
    });
    return {
      bookings: rows.map((b) => ({
        id: b.id,
        kind: b.kind,
        name: b.name,
        seats: b.seats,
        status: b.status,
        paymentStatus: b.paymentStatus,
        amount: b.amount,
        paidAt: b.paidAt,
        createdAt: b.createdAt,
        event: b.event,
      })),
    };
  }

  /** Changes the password after checking the current one. */
  @Post('change-password')
  async changePassword(@Req() req: AuthReq, @Body() body: Record<string, unknown>) {
    const current = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const next = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (next.length < 8 || next.length > 72) throw new BadRequestException('The new password must be 8 to 72 characters long.');
    if (!/[A-Za-z]/.test(next) || !/[0-9]/.test(next)) throw new BadRequestException('The new password needs at least one letter and one number.');
    const me = await this.prisma.user.findUnique({ where: { id: req.user.sub } });
    if (!me) throw new BadRequestException('Account not found.');
    if (!me.passwordHash) throw new BadRequestException('This account has no password yet. Use "Forgot password" on the login page to set one.');
    if (!(await bcrypt.compare(current, me.passwordHash))) throw new BadRequestException('The current password is not correct.');
    if (current === next) throw new BadRequestException('Choose a new password that is different from the current one.');
    await this.prisma.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
    return { message: 'Your password has been changed.' };
  }
}
