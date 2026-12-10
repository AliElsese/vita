import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { Role } from './enums/role.enum.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const role = dto.role ?? Role.PATIENT;

    const user = await this.usersService.create({
      username: dto.username,
      email: dto.email,
      password: hashedPassword,
      role,
      ...(role === Role.DOCTOR && dto.specialization
        ? { specialization: dto.specialization }
        : {}),
    });

    const access_token = await this.signToken(
      user._id.toString(),
      user.username,
      user.email,
      user.role,
    );

    return {
      access_token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone ?? null,
        avatar: user.avatar ?? null,
        specialization: user.specialization ?? null,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailOrPhoneWithPassword(
      dto.emailOrPhone,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const access_token = await this.signToken(
      user._id.toString(),
      user.username,
      user.email,
      user.role,
    );

    return {
      access_token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone ?? null,
        avatar: user.avatar ?? null,
        specialization: user.specialization ?? null,
      },
    };
  }

  private signToken(
    sub: string,
    username: string,
    email: string,
    role: Role,
  ): Promise<string> {
    return this.jwtService.signAsync({ sub, username, email, role });
  }
}
