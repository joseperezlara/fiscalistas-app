import { Injectable, Logger } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from './config.service';

@Injectable()
export class SupabaseService {
  private logger = new Logger('SupabaseService');
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    const url = this.configService.getSupabaseUrl();
    const anonKey = this.configService.getSupabaseAnonKey();

    if (!url || !anonKey) {
      this.logger.warn('⚠️ Supabase no está configurado completamente');
    }

    this.supabase = createClient(url, anonKey);
  }

  /**
   * Obtiene la instancia de Supabase
   */
  getClient(): SupabaseClient {
    return this.supabase;
  }

  /**
   * Obtiene el cliente con privilegios de service role
   * Úsalo solo en el servidor, NUNCA en el cliente
   */
  getServiceRoleClient(): SupabaseClient {
    return createClient(
      this.configService.getSupabaseUrl(),
      this.configService.getSupabaseServiceRoleKey(),
    );
  }

  /**
   * Verifica la conexión a Supabase
   */
  async testConnection(): Promise<boolean> {
    try {
      const { error } = await this.supabase.from('users').select('id').limit(1);
      if (error) {
        this.logger.error('Error de conexión:', error);
        return false;
      }
      return true;
    } catch (error) {
      this.logger.error('Error probando conexión:', error);
      return false;
    }
  }

  /**
   * Método auxiliar para ejecutar queries a la tabla especificada
   */
  async query(table: string, query: Record<string, any> = {}) {
    return this.supabase.from(table).select('*');
  }

  /**
   * Obtiene un registro por ID
   */
  async getById(table: string, id: string) {
    return this.supabase.from(table).select('*').eq('id', id).single();
  }

  /**
   * Inserta un registro
   */
  async insert(table: string, data: Record<string, any>) {
    return this.supabase.from(table).insert([data]).select();
  }

  /**
   * Actualiza un registro
   */
  async update(table: string, id: string, data: Record<string, any>) {
    return this.supabase.from(table).update(data).eq('id', id).select();
  }

  /**
   * Elimina un registro
   */
  async delete(table: string, id: string) {
    return this.supabase.from(table).delete().eq('id', id);
  }
}
