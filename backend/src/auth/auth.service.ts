import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma, User, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto';

const OTP_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 30;
const RESET_MINUTES = 30;
const OTP_MESSAGE = 'If this number is registered, a code has been sent.';

// Used so a wrong email takes about as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

@Injectable()
export class AuthService {
  private readonly log = new Logger('Auth');

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  // ---------- helpers ----------

  /** OTP is only enforced when REQUIRE_OTP=true in .env (turn it on once an SMS provider is connected). */
  private get otpRequired(): boolean {
    return this.config.get<string>('REQUIRE_OTP') === 'true';
  }

  private hash(value: string): string {
    const secret = this.config.getOrThrow<string>('JWT_SECRET');
    return createHash('sha256').update(value + secret).digest('hex');
  }

  private sameHash(a: string, b: string): boolean {
    const x = Buffer.from(a, 'hex');
    const y = Buffer.from(b, 'hex');
    return x.length === y.length && timingSafeEqual(x, y);
  }

  private publicUser(u: User) {
    return {
      id: u.id,
      name: u.name,
      orgName: u.orgName,
      email: u.email,
      phone: u.phone,
      role: u.role,
      isApproved: u.isApproved,
      phoneVerified: u.phoneVerified,
    };
  }

  private async session(u: User, message: string) {
    const accessToken = await this.jwt.signAsync({ sub: u.id, email: u.email, role: u.role });
    return { message, accessToken, user: this.publicUser(u) };
  }

  /** OTP_DEV_MODE=true: no SMS is sent; the code is printed in the server log and shown on the page (testing only). */
  private get otpDevMode(): boolean {
    return this.config.get<string>('OTP_DEV_MODE') === 'true';
  }

  /** No SMS provider is connected yet. */
  private async deliverSms(phone: string, code: string) {
    if (!this.otpDevMode && process.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException('SMS service is not configured');
    }
    this.log.warn(`[DEV ONLY] OTP for +91 ${phone}: ${code}`);
  }

  // ---------- register ----------

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const role = dto.role.toUpperCase() as UserRole;

    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email }, { phone: dto.phone }] },
      select: { email: true },
    });
    if (existing) {
      throw new ConflictException(
        existing.email === email
          ? 'An account with this email already exists'
          : 'An account with this mobile number already exists',
      );
    }

    let user!: User;
    try {
      user = await this.prisma.user.create({
        data: {
          name: dto.name,
          orgName: role === UserRole.VISITOR ? null : dto.orgName ?? null,
          email,
          phone: dto.phone,
          passwordHash: await bcrypt.hash(dto.password, 10),
          role,
          // visitors need no approval; other roles wait for an admin
          isApproved: role === UserRole.VISITOR,
          phoneVerified: !this.otpRequired, // no OTP step while REQUIRE_OTP is off
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('An account with these details already exists');
      }
      throw e;
    }

    if (!this.otpRequired) {
      // account is ready: log the person in straight away
      return { ...(await this.session(user, 'Account created successfully')), otpRequired: false, phone: dto.phone };
    }

    await this.sendOtp(dto.phone);
    return {
      message: 'Registration successful. Enter the code sent to your mobile number.',
      phone: dto.phone,
      otpRequired: true,
    };
  }

  // ---------- login ----------

  async login(emailRaw: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email: emailRaw.toLowerCase() } });
    const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !ok) throw new UnauthorizedException('Invalid email or password');

    if (this.otpRequired && !user.phoneVerified && user.phone) {
      try { await this.sendOtp(user.phone); } catch { /* cooldown: ignore */ }
      throw new ForbiddenException({
        code: 'PHONE_NOT_VERIFIED',
        message: 'Please verify your mobile number to continue',
        phone: user.phone,
      });
    }
    return this.session(user, 'Login successful');
  }

  // ---------- mobile OTP ----------

  async sendOtp(phone: string) {
    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) return { message: OTP_MESSAGE }; // do not reveal which numbers exist
    // In test mode the code is shown on screen, so admin accounts must never use OTP login
    if (this.otpDevMode && user.role === 'ADMIN') return { message: OTP_MESSAGE };

    const last = await this.prisma.otpCode.findFirst({ where: { phone }, orderBy: { createdAt: 'desc' } });
    if (last && Date.now() - last.createdAt.getTime() < OTP_RESEND_SECONDS * 1000) {
      throw new HttpException(
        `Please wait ${OTP_RESEND_SECONDS} seconds before asking for another code`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const code = String(randomInt(100000, 1000000));
    await this.prisma.otpCode.updateMany({ where: { phone, consumed: false }, data: { consumed: true } });
    await this.prisma.otpCode.create({
      data: { phone, codeHash: this.hash(code), expiresAt: new Date(Date.now() + OTP_MINUTES * 60_000) },
    });
    await this.deliverSms(phone, code);
    return this.otpDevMode
      ? { message: 'Test mode: your code is shown below.', devCode: code }
      : { message: OTP_MESSAGE };
  }

  async verifyOtp(phone: string, code: string) {
    const bad = () => new BadRequestException('Invalid or expired code');

    const otp = await this.prisma.otpCode.findFirst({
      where: { phone, consumed: false },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp || otp.expiresAt < new Date()) throw bad();

    if (otp.attempts >= OTP_MAX_ATTEMPTS) {
      await this.prisma.otpCode.update({ where: { id: otp.id }, data: { consumed: true } });
      throw new BadRequestException('Too many wrong attempts. Please ask for a new code');
    }
    await this.prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });

    if (!this.sameHash(otp.codeHash, this.hash(code))) throw bad();

    await this.prisma.otpCode.update({ where: { id: otp.id }, data: { consumed: true } });
    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) throw bad();
    if (this.otpDevMode && user.role === 'ADMIN') throw bad();
    const verified = user.phoneVerified ? user : await this.prisma.user.update({ where: { id: user.id }, data: { phoneVerified: true } });
    return this.session(verified, 'Verified');
  }

  // ---------- password reset ----------

  async forgotPassword(emailRaw: string) {
    const message = 'If an account exists for this email, a reset link has been sent.';
    const user = await this.prisma.user.findUnique({ where: { email: emailRaw.toLowerCase() } });
    if (!user) return { message };

    await this.prisma.passwordResetToken.deleteMany({ where: { userId: user.id, used: false } });
    const token = randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: this.hash(token), expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000) },
    });

    // No email service is connected yet. In development the link is printed here.
    if (process.env.NODE_ENV !== 'production') {
      const site = (this.config.get<string>('FRONTEND_URL') ?? 'http://localhost:5173').split(',')[0];
      this.log.warn(`[DEV ONLY] Password reset link for ${user.email}: ${site}/reset-password?token=${token}`);
    }
    return { message };
  }

  async resetPassword(token: string, password: string) {
    const rec = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash: this.hash(token) } });
    if (!rec || rec.used || rec.expiresAt < new Date()) {
      throw new BadRequestException('This reset link is invalid or has expired');
    }
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: rec.userId }, data: { passwordHash: await bcrypt.hash(password, 10) } }),
      this.prisma.passwordResetToken.update({ where: { id: rec.id }, data: { used: true } }),
    ]);
    return { message: 'Password changed. You can log in now.' };
  }

  // ---------- current user ----------

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Account not found');
    return { user: this.publicUser(user) };
  }
}
