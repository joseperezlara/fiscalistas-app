import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '@config/supabase.service';

const TOTAL_FOUNDING_SPOTS = 100;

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

  async getFoundingSpotsRemaining(): Promise<{
    total: number;
    taken: number;
    remaining: number;
  }> {
    this.logger.log('📊 Consultando spots de socios fundadores...');

    const supabase = this.supabaseService.getClient();
    const { count, error } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_founder', true);

    if (error) {
      this.logger.error('Error consultando fundadores:', error);
      throw error;
    }

    const taken = count || 0;
    const remaining = Math.max(0, TOTAL_FOUNDING_SPOTS - taken);

    return {
      total: TOTAL_FOUNDING_SPOTS,
      taken,
      remaining,
    };
  }
}
