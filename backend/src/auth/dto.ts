import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// Admin accounts are never created from the public form.
export const SIGNUP_ROLES = ['visitor', 'artist', 'academy', 'organizer', 'vendor'];

const PHONE = /^[6-9]\d{9}$/; // 10-digit Indian mobile number

export class RegisterDto {
  @Transform(trim)
  @IsString()
  @Length(2, 100, { message: 'Enter your full name' })
  name!: string;

  // required for every role except visitor
  @ValidateIf((o: RegisterDto) => o.role !== 'visitor')
  @Transform(trim)
  @IsString()
  @Length(2, 150, { message: 'Enter your organization or business name' })
  orgName?: string;

  @Transform(trim)
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(150)
  email!: string;

  @Transform(trim)
  @Matches(PHONE, { message: 'Enter a 10-digit mobile number' })
  phone!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72, { message: 'Password must be at most 72 characters' })
  password!: string;

  @IsIn(SIGNUP_ROLES, { message: 'Choose a valid account type' })
  role!: string;
}

export class LoginDto {
  @Transform(trim)
  @IsEmail({}, { message: 'Enter a valid email address' })
  email!: string;

  @IsString()
  @MinLength(1, { message: 'Enter your password' })
  @MaxLength(72)
  password!: string;
}

export class PhoneDto {
  @Transform(trim)
  @Matches(PHONE, { message: 'Enter a 10-digit mobile number' })
  phone!: string;
}

export class VerifyOtpDto extends PhoneDto {
  @Transform(trim)
  @Matches(/^\d{6}$/, { message: 'Enter the 6-digit code' })
  code!: string;
}

export class ForgotPasswordDto {
  @Transform(trim)
  @IsEmail({}, { message: 'Enter a valid email address' })
  email!: string;
}

export class ResetPasswordDto {
  @IsString()
  @Length(20, 200, { message: 'This reset link is not valid' })
  token!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72, { message: 'Password must be at most 72 characters' })
  password!: string;
}
