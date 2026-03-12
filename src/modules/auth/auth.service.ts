import { Injectable, BadRequestException, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SupabaseService } from '@config/supabase.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  private logger = new Logger('AuthService');

  constructor(
    private supabaseService: SupabaseService,
    private jwtService: JwtService,
  ) {}

  /**
   * Registra un nuevo usuario
   */
  async register(email: string, password: string, name: string) {
    try {
      // Validaciones básicas
      if (!email || !password || !name) {
        throw new BadRequestException('Email, password y name son requeridos');
      }

      if (password.length < 8) {
        throw new BadRequestException('La contraseña debe tener al menos 8 caracteres');
      }

      // Verificar si el usuario ya existe
      const { data: existingUser } = await this.supabaseService
        .getClient()
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser) {
        throw new BadRequestException('El correo electrónico ya está registrado');
      }

      // Hash de la contraseña
      const passwordHash = await bcrypt.hash(password, 10);

      // Crear usuario
      const { data, error } = await this.supabaseService
        .getClient()
        .from('users')
        .insert([
          {
            email,
            password_hash: passwordHash,
            name,
            role: 'Fiscalista',
          },
        ])
        .select()
        .single();

      if (error) {
        this.logger.error('Error registrando usuario:', error);
        throw new BadRequestException('Error al registrar usuario');
      }

      // Crear configuración por defecto
      await this.supabaseService
        .getClient()
        .from('user_settings')
        .insert([
          {
            user_id: data.id,
            plan_type: 'basic',
          },
        ]);

      // Crear suscripción
      await this.supabaseService
        .getClient()
        .from('subscriptions')
        .insert([
          {
            user_id: data.id,
            plan: 'basic',
            status: 'active',
          },
        ]);

      // Generar JWT
      const token = this.generateToken(data.id, data.email);

      this.logger.log(`✅ Usuario registrado: ${email}`);

      return {
        user: {
          id: data.id,
          email: data.email,
          name: data.name,
        },
        token,
      };
    } catch (error) {
      this.logger.error('Error en registro:', error);
      throw error;
    }
  }

  /**
   * Inicia sesión con email y contraseña
   */
  async login(email: string, password: string) {
    try {
      if (!email || !password) {
        throw new UnauthorizedException('Email y password son requeridos');
      }

      // Buscar usuario
      const { data: user, error } = await this.supabaseService
        .getClient()
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        throw new UnauthorizedException('Credenciales inválidas');
      }

      // Validar contraseña
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Credenciales inválidas');
      }

      // Obtener configuración del usuario
      const { data: settings } = await this.supabaseService
        .getClient()
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // Generar JWT
      const token = this.generateToken(user.id, user.email);

      this.logger.log(`✅ Login exitoso: ${email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          settings,
        },
        token,
      };
    } catch (error) {
      this.logger.error('Error en login:', error);
      throw error;
    }
  }

  /**
   * Genera un JWT para el usuario
   */
  private generateToken(userId: string, email: string): string {
    return this.jwtService.sign({
      sub: userId,
      email,
      iat: Math.floor(Date.now() / 1000),
    });
  }

  /**
   * Valida un JWT y retorna el payload
   */
  async validateToken(token: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  /**
   * Obtiene el usuario actual desde el token
   */
  async getCurrentUser(userId: string) {
    const { data: user, error } = await this.supabaseService
      .getClient()
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return user;
  }
}
