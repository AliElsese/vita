import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Role } from '../enums/role.enum.js';

export class RegisterDto {
  @ApiProperty({ example: 'ahmed_patient' })
  @IsString()
  @IsNotEmpty({ message: 'Username is required' })
  username: string;

  @ApiProperty({ example: 'patient@vita.com' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @ApiProperty({ example: '123456', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty({ message: 'Confirm password is required' })
  confirmPassword: string;

  @ApiPropertyOptional({
    enum: Role,
    default: Role.PATIENT,
    description: 'User role (defaults to patient if omitted)',
  })
  @IsOptional()
  @IsEnum(Role, { message: 'Role must be either patient or doctor' })
  role?: Role;

  @ApiPropertyOptional({
    example: 'Cardiology',
    description: 'Doctor specialization (stored only when role is doctor)',
  })
  @IsOptional()
  @IsString()
  specialization?: string;
}
