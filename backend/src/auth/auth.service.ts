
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

import { JwtService } from '@nestjs/jwt';
import { User, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

import {
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from 'crypto';

import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

const OTP_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 30;
const RESET_MINUTES = 30;

const MESSAGE_CENTRAL_BASE =
  'https://cpaas.messagecentral.com';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  private get otpRequired(): boolean {
    return process.env.REQUIRE_OTP === 'true';
  }

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  // ==========================================
  // HELPERS
  // ==========================================

  private hash(value: string): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new ServiceUnavailableException(
        'JWT_SECRET is not configured',
      );
    }

    return createHash('sha256')
      .update(value + secret)
      .digest('hex');
  }

  private sameHash(a: string, b: string): boolean {
    const x = Buffer.from(a, 'hex');
    const y = Buffer.from(b, 'hex');

    return (
      x.length === y.length &&
      timingSafeEqual(x, y)
    );
  }

  private normalizePhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');

    const normalized =
      cleaned.startsWith('91') && cleaned.length === 12
        ? cleaned.substring(2)
        : cleaned;

    if (!/^[6-9]\d{9}$/.test(normalized)) {
      throw new BadRequestException(
        'Invalid Indian mobile number',
      );
    }

    return normalized;
  }

  private publicUser(user: User) {
    return {
      id: user.id,
      name: user.name,
      orgName: user.orgName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isApproved: user.isApproved,
      phoneVerified: user.phoneVerified,
    };
  }

  private async createSession(
    user: User,
    message: string,
  ) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      message,
      accessToken,
      user: this.publicUser(user),
    };
  }

  // ==========================================
  // MESSAGE CENTRAL API
  // ==========================================

  private async messageCentralRequest(
    path: string,
    method: 'GET' | 'POST',
  ): Promise<any> {
    const token = process.env.MESSAGE_CENTRAL_AUTH_TOKEN;

    if (!token) {
      throw new ServiceUnavailableException(
        'Message Central auth token is not configured',
      );
    }

    try {
      const response = await fetch(
        `${MESSAGE_CENTRAL_BASE}${path}`,
        {
          method,
          headers: {
            authToken: token,
            accept: '*/*',
          },
          signal: AbortSignal.timeout(15000),
        },
      );

      const result: any = await response.json();

      if (
        response.status === 401 ||
        response.status === 403
      ) {
        this.logger.error(
          'Message Central authentication failed. Check token expiry.',
        );

        throw new ServiceUnavailableException(
          'OTP service authentication failed. Please contact support.',
        );
      }

      if (!response.ok) {
        this.logger.error(
          `Message Central HTTP error: ${response.status}`,
        );

        throw new ServiceUnavailableException(
          'Message Central service is unavailable',
        );
      }

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        'Message Central API connection failed',
      );

      throw new ServiceUnavailableException(
        'Unable to connect to OTP service',
      );
    }
  }

  // ==========================================
  // SEND OTP
  // ==========================================

  async sendOtp(dto: SendOtpDto) {
    const phone = this.normalizePhone(dto.phone);

    // ========================================
    // PRODUCTION: MESSAGE CENTRAL
    // ========================================

    if (process.env.NODE_ENV === 'production') {
      if (!this.otpRequired) {
        throw new ServiceUnavailableException(
          'OTP verification is not enabled in production',
        );
      }

      const latest = await this.prisma.otpCode.findFirst({
        where: {
          phone,
          consumed: false,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      if (
        latest &&
        Date.now() - latest.createdAt.getTime() <
          OTP_RESEND_SECONDS * 1000
      ) {
        throw new HttpException(
          'Please wait 30 seconds before requesting another OTP',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      const params = new URLSearchParams({
        countryCode: '91',
        flowType: 'SMS',
        mobileNumber: phone,
        otpLength: '6',
      });

      const result = await this.messageCentralRequest(
        `/verification/v3/send?${params.toString()}`,
        'POST',
      );

      const verificationId =
        result?.data?.verificationId;

      const success =
        String(result?.responseCode) === '200' ||
        String(result?.data?.responseCode) === '200';

      if (!success || !verificationId) {
        this.logger.error(
          'Message Central did not return a successful verification ID',
        );

        throw new ServiceUnavailableException(
          'Unable to send OTP. Please try again.',
        );
      }

      // Invalidate older OTP sessions only after a new
      // OTP has been successfully requested.
      await this.prisma.otpCode.updateMany({
        where: {
          phone,
          consumed: false,
        },
        data: {
          consumed: true,
        },
      });

      await this.prisma.otpCode.create({
        data: {
          phone,
          verificationId: `MC:${verificationId}`,
          expiresAt: new Date(
            Date.now() + OTP_MINUTES * 60_000,
          ),
        },
      });

      return {
        message: 'OTP sent successfully to your mobile number',
        phone,
        verificationId: String(verificationId),
        expiresIn: OTP_MINUTES * 60,
      };
    }

    // ========================================
    // LOCAL DEVELOPMENT OTP
    // ========================================

    const latest = await this.prisma.otpCode.findFirst({
      where: {
        phone,
        consumed: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (
      latest &&
      Date.now() - latest.createdAt.getTime() <
        OTP_RESEND_SECONDS * 1000
    ) {
      throw new HttpException(
        'Please wait 30 seconds before requesting another OTP',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    await this.prisma.otpCode.updateMany({
      where: {
        phone,
        consumed: false,
      },
      data: {
        consumed: true,
      },
    });

    const otp = randomInt(100000, 1000000).toString();
    const sessionId = randomBytes(16).toString('hex');

    const storedValue =
      `${sessionId}:${this.hash(otp)}`;

    await this.prisma.otpCode.create({
      data: {
        phone,
        verificationId: storedValue,
        expiresAt: new Date(
          Date.now() + OTP_MINUTES * 60_000,
        ),
      },
    });

    this.logger.warn(
      `[LOCAL DEVELOPMENT OTP] Mobile: ${phone} | OTP: ${otp}`,
    );

    return {
      message: 'OTP generated successfully',
      phone,
      verificationId: sessionId,
      expiresIn: OTP_MINUTES * 60,
      developmentOtp: otp,
    };
  }

  // ==========================================
  // VERIFY OTP
  // ==========================================

  async verifyOtp(dto: VerifyOtpDto) {
    const phone = this.normalizePhone(dto.phone);

    // ========================================
    // PRODUCTION: MESSAGE CENTRAL VERIFICATION
    // ========================================

    if (process.env.NODE_ENV === 'production') {
      if (!this.otpRequired) {
        throw new ServiceUnavailableException(
          'OTP verification is not enabled in production',
        );
      }

      const otpRecord =
        await this.prisma.otpCode.findFirst({
          where: {
            phone,
            verificationId: `MC:${dto.verificationId}`,
            consumed: false,
          },
        });

      if (
        !otpRecord ||
        otpRecord.expiresAt < new Date()
      ) {
        throw new BadRequestException(
          'Invalid or expired OTP request',
        );
      }

      if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        await this.prisma.otpCode.update({
          where: {
            id: otpRecord.id,
          },
          data: {
            consumed: true,
          },
        });

        throw new BadRequestException(
          'Too many attempts. Please request a new OTP.',
        );
      }

      await this.prisma.otpCode.update({
        where: {
          id: otpRecord.id,
        },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      const params = new URLSearchParams({
        verificationId: dto.verificationId,
        code: dto.otp,
      });

      const result = await this.messageCentralRequest(
        `/verification/v3/validateOtp?${params.toString()}`,
        'GET',
      );

      const verified =
        String(result?.data?.verificationStatus) ===
        'VERIFICATION_COMPLETED';

      if (!verified) {
        const currentAttempts = otpRecord.attempts + 1;

        if (currentAttempts >= OTP_MAX_ATTEMPTS) {
          await this.prisma.otpCode.update({
            where: {
              id: otpRecord.id,
            },
            data: {
              consumed: true,
            },
          });
        }

        throw new BadRequestException(
          'Invalid OTP. Please try again.',
        );
      }

      await this.prisma.otpCode.update({
        where: {
          id: otpRecord.id,
        },
        data: {
          consumed: true,
        },
      });
    } else {
      // ======================================
      // LOCAL DEVELOPMENT OTP VERIFICATION
      // ======================================

      const otpRecord =
        await this.prisma.otpCode.findFirst({
          where: {
            phone,
            verificationId: {
              startsWith: `${dto.verificationId}:`,
            },
            consumed: false,
          },
        });

      if (
        !otpRecord ||
        otpRecord.expiresAt < new Date()
      ) {
        throw new BadRequestException(
          'Invalid or expired OTP request',
        );
      }

      if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        await this.prisma.otpCode.update({
          where: {
            id: otpRecord.id,
          },
          data: {
            consumed: true,
          },
        });

        throw new BadRequestException(
          'Too many attempts. Please request a new OTP.',
        );
      }

      await this.prisma.otpCode.update({
        where: {
          id: otpRecord.id,
        },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      const separatorIndex =
        otpRecord.verificationId.lastIndexOf(':');

      const storedHash =
        otpRecord.verificationId.substring(
          separatorIndex + 1,
        );

      const enteredHash = this.hash(dto.otp);

      if (!this.sameHash(storedHash, enteredHash)) {
        throw new BadRequestException('Invalid OTP');
      }

      await this.prisma.otpCode.update({
        where: {
          id: otpRecord.id,
        },
        data: {
          consumed: true,
        },
      });
    }

    // ========================================
    // CREATE USER SESSION
    // ========================================

    let user = await this.prisma.user.findUnique({
      where: {
        phone,
      },
    });

    // Do not allow local test OTP to authenticate admins.
    if (
      user &&
      user.role === UserRole.ADMIN &&
      process.env.NODE_ENV !== 'production' &&
      process.env.OTP_DEV_MODE === 'true'
    ) {
      throw new BadRequestException('Invalid OTP');
    }

    // Automatically create visitor account for new users.
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone,
          name: null,
          email: null,
          passwordHash: null,
          role: UserRole.VISITOR,
          isApproved: true,
          phoneVerified: true,
        },
      });

      this.logger.log(
        `New visitor account created for ${phone}`,
      );
    } else {
      user = await this.prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          phoneVerified: true,
        },
      });
    }

    return this.createSession(
      user,
      'Mobile OTP login successful',
    );
  }

  // ==========================================
  // EMAIL REGISTRATION
  // ==========================================

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const role = dto.role.toUpperCase() as UserRole;

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email },
          ...(dto.phone
            ? [{ phone: dto.phone }]
            : []),
        ],
      },
    });

    if (existing) {
      throw new ConflictException(
        'An account with these details already exists',
      );
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        orgName:
          role === UserRole.VISITOR
            ? null
            : dto.orgName ?? null,
        email,
        phone: dto.phone,
        passwordHash: await bcrypt.hash(
          dto.password,
          10,
        ),
        role,
        isApproved: role === UserRole.VISITOR,
        phoneVerified: !this.otpRequired,
      },
    });

    if (this.otpRequired) {
      return {
        message: 'Registration successful',
        user: this.publicUser(user),
        otpRequired: true,
      };
    }

    return {
      ...(await this.createSession(
        user,
        'Account created successfully',
      )),
      otpRequired: false,
    };
  }

  // ==========================================
  // EMAIL LOGIN
  // ==========================================

  async login(
    emailRaw: string,
    password: string,
  ) {
    const email = emailRaw.toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const valid = await bcrypt.compare(
      password,
      user.passwordHash,
    );

    if (!valid) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    if (
      this.otpRequired &&
      user.phone &&
      !user.phoneVerified
    ) {
      throw new ForbiddenException({
        code: 'PHONE_NOT_VERIFIED',
        message: 'Please verify your mobile number',
      });
    }

    return this.createSession(
      user,
      'Login successful',
    );
  }

  // ==========================================
  // FORGOT PASSWORD
  // ==========================================

  async forgotPassword(emailRaw: string) {
    const message =
      'If an account exists for this email, a reset link has been sent.';

    const user = await this.prisma.user.findUnique({
      where: {
        email: emailRaw.toLowerCase(),
      },
    });

    if (!user || !user.email) {
      return { message };
    }

    await this.prisma.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
        used: false,
      },
    });

    const token = randomBytes(32).toString('hex');

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hash(token),
        expiresAt: new Date(
          Date.now() + RESET_MINUTES * 60_000,
        ),
      },
    });

    if (process.env.NODE_ENV !== 'production') {
      const frontendUrl =
        process.env.FRONTEND_URL ||
        'http://localhost:5173';

      this.logger.warn(
        `[DEV ONLY] Password reset link: ${frontendUrl}/reset-password?token=${token}`,
      );
    }

    return { message };
  }

  // ==========================================
  // RESET PASSWORD
  // ==========================================

  async resetPassword(
    token: string,
    password: string,
  ) {
    const record =
      await this.prisma.passwordResetToken.findUnique({
        where: {
          tokenHash: this.hash(token),
        },
      });

    if (
      !record ||
      record.used ||
      record.expiresAt < new Date()
    ) {
      throw new BadRequestException(
        'This reset link is invalid or expired',
      );
    }

    const passwordHash = await bcrypt.hash(
      password,
      10,
    );

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: {
          id: record.userId,
        },
        data: {
          passwordHash,
        },
      }),

      this.prisma.passwordResetToken.update({
        where: {
          id: record.id,
        },
        data: {
          used: true,
        },
      }),
    ]);

    return {
      message: 'Password changed successfully',
    };
  }

  // ==========================================
  // CURRENT USER
  // ==========================================

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        'Account not found',
      );
    }

    return {
      user: this.publicUser(user),
    };
  }
}
