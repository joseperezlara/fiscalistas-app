import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '@config/supabase.service';

@Injectable()
export class UsersService {
  private logger = new Logger('UsersService');

  constructor(private supabaseService: SupabaseService) {}

  async getProfile(userId: string) {
    this.logger.log(`👤 Obteniendo perfil de usuario ${userId.substring(0, 8)}...`);
    // TODO: Obtener de BD
    return { user: { id: userId } };
  }

  async updateSettings(userId: string, settings: any) {
    this.logger.log(`⚙️ Actualizando configuración`);
    // TODO: Actualizar en BD
    return { message: 'Configuración actualizada' };
  }
}
