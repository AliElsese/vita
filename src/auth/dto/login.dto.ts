import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'patient@vita.com',
    description: 'User email address or phone number',
  })
  @IsString()
  @IsNotEmpty({ message: 'Email or phone is required' })
  emailOrPhone: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password: string;
}
