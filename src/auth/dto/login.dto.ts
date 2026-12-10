import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Email or phone is required' })
  emailOrPhone: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password: string;
}
