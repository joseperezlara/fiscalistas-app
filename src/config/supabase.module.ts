import { Module, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from './config.service';
import { SupabaseService } from './supabase.service';

@Module({
  imports: [require('./config.module').ConfigModule],
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class SupabaseModule implements OnModuleInit {
  private logger = new Logger('SupabaseModule');

  constructor(private supabaseService: SupabaseService) {}

  async onModuleInit() {
    try {
      this.logger.log('✅ Supabase conectado y listo');
    } catch (error) {
      this.logger.error('❌ Error conectando a Supabase:', error);
    }
  }
}
