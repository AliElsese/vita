import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import {
  type AuthenticatedUser,
  JwtAuthGuard,
} from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Role } from './enums/role.enum.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new Patient or Doctor account' })
  @ApiResponse({ status: 201, description: 'User registered and JWT issued' })
  @ApiResponse({ status: 400, description: 'Validation error or passwords do not match' })
  @ApiResponse({ status: 409, description: 'Email is already registered' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login with email or phone and password' })
  @ApiResponse({ status: 201, description: 'Login successful and JWT issued' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Get decoded JWT payload for the current user' })
  @ApiResponse({ status: 200, description: 'Authenticated user token payload' })
  @ApiResponse({ status: 401, description: 'Missing or invalid token' })
  getProfile(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiBearerAuth()
  @Get('doctor-only')
  @ApiOperation({ summary: 'Doctor-only protected test endpoint' })
  @ApiResponse({ status: 200, description: 'Welcome Doctor' })
  @ApiResponse({ status: 403, description: 'Forbidden — Doctor role required' })
  doctorOnly(@CurrentUser() user: AuthenticatedUser) {
    return {
      message: 'Welcome Doctor',
      user,
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PATIENT)
  @ApiBearerAuth()
  @Get('patient-only')
  @ApiOperation({ summary: 'Patient-only protected test endpoint' })
  @ApiResponse({ status: 200, description: 'Welcome Patient' })
  @ApiResponse({ status: 403, description: 'Forbidden — Patient role required' })
  patientOnly(@CurrentUser() user: AuthenticatedUser) {
    return {
      message: 'Welcome Patient',
      user,
    };
  }
}
