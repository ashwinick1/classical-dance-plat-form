
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Throttle } from '@nestjs/throttler';

import { AuthService } from './auth.service';
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto';

import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

import { JwtAuthGuard } from './jwt-auth.guard';

const strict = {
  default: {
    limit: 8,
    ttl: 60000,
  },
};

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // Email registration
  @Post('register')
  @Throttle(strict)
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  // Email and password login
  @Post('login')
  @HttpCode(200)
  @Throttle(strict)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  // Send mobile OTP
  @Post('otp/send')
  @HttpCode(200)
  @Throttle(strict)
  sendOtp(@Body() dto: SendOtpDto) {
    return this.auth.sendOtp(dto);
  }

  // Verify mobile OTP
  @Post('otp/verify')
  @HttpCode(200)
  @Throttle(strict)
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.auth.verifyOtp(dto);
  }

  // Forgot password
  @Post('forgot-password')
  @HttpCode(200)
  @Throttle(strict)
  forgot(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto.email);
  }

  // Reset password
  @Post('reset-password')
  @HttpCode(200)
  @Throttle(strict)
  reset(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto.token, dto.password);
  }

  // Get logged-in user
  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: { user: { sub: number } }) {
    return this.auth.me(req.user.sub);
  }
}
