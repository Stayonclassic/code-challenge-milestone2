import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';

const userExample = {
  id: 'U001',
  username: 'johndoe',
  email: 'johndoe@example.com',
  createdAt: '2026-04-20T10:00:00.000Z',
};

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Mendaftarkan pengguna baru.
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({
    description: 'User successfully registered',
    schema: { example: userExample },
  })
  @ApiBadRequestResponse({
    description: 'Invalid input or email already registered',
    schema: {
      example: {
        message: 'Email sudah terdaftar',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Login pengguna dan mengembalikan token JWT.
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Login and receive JWT access token' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Login successful; JWT access token returned',
    schema: {
      example: {
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: userExample,
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body',
    schema: {
      example: {
        message: ['Format email tidak valid', 'Password tidak boleh kosong'],
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password',
    schema: {
      example: {
        message: 'Email atau password salah',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
