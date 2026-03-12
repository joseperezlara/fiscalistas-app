import { Controller, Post, Body, HttpCode, Logger } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  private logger = new Logger('AuthController');

  constructor(private authService: AuthService) {}

  /**
   * POST /auth/register
   * Registra un nuevo usuario
   */
  @Post('register')
  @HttpCode(201)
  async register(
    @Body()
    body: {
      email: string;
      password: string;
      name: string;
    },
  ) {
    this.logger.log(`📝 Intento de registro: ${body.email}`);
    return this.authService.register(body.email, body.password, body.name);
  }

  /**
   * POST /auth/login
   * Inicia sesión y retorna JWT
   */
  @Post('login')
  @HttpCode(200)
  async login(
    @Body()
    body: {
      email: string;
      password: string;
    },
  ) {
    this.logger.log(`🔐 Intento de login: ${body.email}`);
    return this.authService.login(body.email, body.password);
  }

  /**
   * POST /auth/forgot-password
   * Solicita recuperación de contraseña
   */
  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() body: { email: string }) {
    this.logger.log(`🔑 Solicitud de recuperación: ${body.email}`);
    // TODO: Implementar envío de email de recuperación
    return {
      message:
        'Si el correo existe, se envió un enlace de recuperación (TODO: implementar)',
    };
  }
}
